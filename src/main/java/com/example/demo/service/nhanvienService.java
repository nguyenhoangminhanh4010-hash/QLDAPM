package com.example.demo.service;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.repository.nhanvienRepository;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.stereotype.Service;
@Service
public class nhanvienService {
    private final nhanvienRepository repository;
    private final xacthucService auth;
    private final GiaoDich transactions;
    public nhanvienService(nhanvienRepository repository,xacthucService auth,GiaoDich transactions) { this.repository=repository;this.auth=auth;this.transactions=transactions; }
    public Object profile(nguoithaotac actor) { return first(repository.findProfile(params("id",actor.getId()))); }
    public Object list() { return repository.findAll(Map.of()); }
    public Object create(Map<String,Object> input) {
        Map<String,Object> values=yeucauDto.staff(input,true);values.put("hash",auth.hash((String)values.remove("password")));
        return transactions.run(()->{Map<String,Object> user=first(repository.insertUser(values));values.put("uid",user.get("MaNguoiDung"));return first(repository.insertStaff(values));});
    }
    public Object update(int id,Map<String,Object> input) {
        Map<String,Object> values=yeucauDto.staff(input,false);values.put("id",id);
        if(values.containsKey("password")) values.put("hash",auth.hash((String)values.remove("password")));
        return transactions.run(()->{
            Map<String,Object> user=first(repository.findUserForUpdate(params("id",id)));
            if(user==null) throw new LoiApi(404,"Không tìm thấy nhân viên.");
            values.put("uid",user.get("MaNguoiDung"));repository.updateUser(values);
            if(values.containsKey("hash")) repository.updatePassword(values);
            repository.updateStaff(values);return Map.of("ok",true);
        });
    }
    public Object disable(int id) {
        return transactions.run(()->{if(first(repository.findUserForUpdate(params("id",id)))==null) throw new LoiApi(404,"Không tìm thấy nhân viên.");repository.disableStaff(params("id",id));return Map.of("ok",true,"message","Đã ngừng hoạt động nhân viên và khóa đăng nhập. Hồ sơ và lịch sử được giữ lại.");});
    }
}
