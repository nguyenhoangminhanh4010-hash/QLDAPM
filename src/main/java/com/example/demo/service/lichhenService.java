package com.example.demo.service;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.repository.lichhenRepository;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.stereotype.Service;
@Service
public class lichhenService {
    private final lichhenRepository repository;
    private final GiaoDich transactions;
    private final thanhtoanService payments;
    private static final Map<String,List<String>> ALLOWED=Map.of("cho_xac_nhan",List.of("da_xac_nhan","da_huy"),"da_xac_nhan",List.of("dang_thuc_hien","da_huy"),"dang_thuc_hien",List.of("hoan_thanh"),"hoan_thanh",List.of(),"da_huy",List.of());
    private static final Map<String,String> LABELS=Map.of("cho_xac_nhan","Chờ xác nhận","da_xac_nhan","Đã xác nhận","dang_thuc_hien","Đang thực hiện","hoan_thanh","Hoàn thành","da_huy","Đã hủy");
    public lichhenService(lichhenRepository repository,GiaoDich transactions,thanhtoanService payments) { this.repository=repository;this.transactions=transactions;this.payments=payments; }
    public Object create(Map<String,Object> input,nguoithaotac actor) {
        if(actor==null) throw new LoiApi(401,"Vui lòng đăng nhập để đặt lịch.");
        Map<String,Object> values=yeucauDto.booking(input);
        return transactions.run(()->{
            if(values.get("MaThuCung")!=null) {
                Map<String,Object> pet=first(repository.findOwnedPet(params("pet",values.get("MaThuCung"),"owner",actor.getId())));
                if(pet==null) throw new LoiApi(403,"Bạn chỉ được đặt lịch bằng hồ sơ thú cưng của mình.");values.put("TenThuCung",pet.get("TenThuCung"));
                if(first(repository.findActivePetBookingAtTime(params("pet",values.get("MaThuCung"),"date",values.get("date"))))!=null)
                    throw new LoiApi(409,"Thú cưng đã có lịch hẹn vào thời gian này.");
            }
            List<?> ids=(List<?>)values.get("services");
            List<Map<String,Object>> services=repository.findAvailableServices(params("ids",ids));
            if(services.size()!=ids.size()) throw new LoiApi(400,"Dịch vụ không còn khả dụng.");
            values.put("customer",actor.getId());values.put("pet",values.get("MaThuCung"));
            int id=((Number)first(repository.insertBooking(values)).get("MaLichHen")).intValue();
            for(Map<String,Object> service:services) repository.insertDetail(params("id",id,"service",service.get("MaDichVu"),"price",service.get("Gia")));
            return Map.of("id",id);
        });
    }
    public Object mine(nguoithaotac actor) { if(actor==null) throw new LoiApi(401,"Vui lòng đăng nhập.");return repository.findMine(params("id",actor.getId())); }
    public Object all() { return repository.findAll(Map.of()); }
    public Object staff() { return repository.findStaff(Map.of()); }
    public Object change(int id,Map<String,Object> input,nguoithaotac actor) {
        String status=yeucauDto.status(input);
        return transactions.run(()->{
            Map<String,Object> row=first(repository.findBookingForUpdate(params("id",id)));
            if(row==null) throw new LoiApi(404,"Không tìm thấy lịch hẹn.");
            if(status.equals(row.get("TrangThai"))) return Map.of("ok",true);
            if(!ALLOWED.getOrDefault(row.get("TrangThai"),List.of()).contains(status)) throw new LoiApi(409,"Không thể chuyển trạng thái này. Vui lòng tải lại danh sách lịch.");
            if(!actor.admin()&&row.get("MaNhanVien")!=null&&!Objects.equals(row.get("MaNhanVien"),actor.getStaffId())) throw new LoiApi(409,"Lịch này đang do nhân viên khác phụ trách.");
            repository.updateStatus(params("id",id,"status",status,"staff",actor.getStaffId()));
            Map<String,Object> invoice="hoan_thanh".equals(status)?payments.ensureInvoice(id):null;
            if(row.get("MaKhachHang")!=null) {
                String message=invoice==null?"Lịch #"+id+" của "+row.get("TenThuCung")+": "+LABELS.get(status)+".":row.get("TenThuCung")+" đã hoàn thành dịch vụ. Mời bạn đến MiaPetSpa đón bé yêu và thanh toán "+thanhtoanService.money(invoice.get("SoTien"))+" trực tiếp tại cửa hàng. Mã lịch #"+id+".";
                repository.insertStatusNotification(params("owner",row.get("MaKhachHang"),"id",id,"title",invoice==null?"Cập nhật lịch hẹn":"Bé đã hoàn thành dịch vụ — mời bạn đến đón!","type",invoice==null?"trang_thai":"don_be","message",message,"key","trang_thai:"+id+":"+status));
            }
            return Map.of("ok",true);
        });
    }
}
