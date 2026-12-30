package com.example.demo.service;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.repository.*;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.stereotype.Service;
@Service
public class thanhtoanService {
    private final thanhtoanRepository repository;
    private final danhsachthanhtoanRepository lists;
    private final GiaoDich transactions;
    public thanhtoanService(thanhtoanRepository repository,danhsachthanhtoanRepository lists,GiaoDich transactions) { this.repository=repository;this.lists=lists;this.transactions=transactions; }
    public static String money(Object value) { return java.text.NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN")).format(value)+" ₫"; }
    public Map<String,Object> ensureInvoice(int id) {
        Map<String,Object> values=params("id",id),invoice=first(repository.findInvoiceForUpdate(values));
        if(invoice!=null) return invoice;
        Map<String,Object> detail=first(repository.invoiceDetails(values));
        if(((Number)detail.get("total")).intValue()==0) throw new LoiApi(409,"Lịch hẹn thiếu chi tiết dịch vụ nên chưa thể lập thanh toán.");
        values.put("amount",detail.get("amount"));return first(repository.insertInvoice(values));
    }
    public Object list() { return lists.findCompletedPayments(Map.of()); }
    public Object pay(int id,Map<String,Object> input,nguoithaotac actor) {
        if(!Boolean.TRUE.equals(input.get("confirm"))) throw yeucauDto.invalid("Vui lòng xác nhận thanh toán");
        return transactions.run(()->{
            Map<String,Object> booking=first(repository.findBookingForUpdate(params("id",id)));
            if(booking==null) throw new LoiApi(404,"Không tìm thấy lịch hẹn.");
            if(!"hoan_thanh".equals(booking.get("TrangThai"))) throw new LoiApi(409,"Chỉ thanh toán sau khi dịch vụ hoàn thành.");
            if(!actor.admin()&&booking.get("MaNhanVien")!=null&&!Objects.equals(booking.get("MaNhanVien"),actor.getStaffId())) throw new LoiApi(403,"Chỉ nhân viên phụ trách hoặc admin được xác nhận khoản này.");
            Map<String,Object> invoice=ensureInvoice(id);
            if("da_thanh_toan".equals(invoice.get("TrangThai"))) return Map.of("ok",true,"alreadyPaid",true,"payment",invoice);
            if(!"chua_thanh_toan".equals(invoice.get("TrangThai"))) throw new LoiApi(409,"Khoản thanh toán không ở trạng thái chờ thu.");
            invoice=first(repository.collectPayment(params("actor",actor.getId(),"paymentId",invoice.get("MaThanhToan"))));
            if(booking.get("MaKhachHang")!=null) repository.insertPaymentNotification(params("owner",booking.get("MaKhachHang"),"id",id,"key","thanh_toan:"+id,"message","MiaPetSpa đã ghi nhận thanh toán tiền mặt giả lập "+money(invoice.get("SoTien"))+" cho lịch #"+id+" của "+booking.get("TenThuCung")+". Cảm ơn bạn và hẹn gặp lại bé!"));
            return Map.of("ok",true,"alreadyPaid",false,"payment",invoice);
        });
    }
    public Object revenue(Map<String,Object> filters) {
        Map<String,Object> params=yeucauDto.revenue(filters),period=new LinkedHashMap<>(params);period.putAll(first(repository.revenuePeriod(params)));
        return Map.of("summary",first(repository.revenueSummary(Map.of())),"period",period,"daily",repository.revenueDaily(params),"receipts",repository.revenueReceipts(params));
    }
}
