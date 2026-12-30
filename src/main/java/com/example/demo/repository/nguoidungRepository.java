package com.example.demo.repository;
import java.util.*;
import org.springframework.stereotype.Repository;
import static com.example.demo.repository.dulieuRepository.*;
@Repository
public class nguoidungRepository {
    private final dulieuRepository db;
    public nguoidungRepository(dulieuRepository db) { this.db=db; }
    public Map<String,Object> findByLogin(String login) { return first(db.execute("SELECT * FROM NGUOI_DUNG WHERE (Email=:login OR TenDangNhap=:login) AND TrangThai=1",params("login",login))); }
    public Map<String,Object> findActiveUser(int id) { return first(db.execute("SELECT MaNguoiDung,HoTen,Email,SoDienThoai,DiaChi,VaiTro,AnhDaiDien,(SELECT MaNhanVien FROM NHAN_VIEN n WHERE n.MaNguoiDung=NGUOI_DUNG.MaNguoiDung) AS MaNhanVien FROM NGUOI_DUNG WHERE MaNguoiDung=:id AND TrangThai=1",params("id",id))); }
    public Map<String,Object> create(Map<String,Object> values) { return first(db.execute("INSERT INTO NGUOI_DUNG(TenDangNhap,HoTen,Email,SoDienThoai,DiaChi,MatKhauHash) OUTPUT INSERTED.MaNguoiDung,INSERTED.HoTen,INSERTED.Email,INSERTED.VaiTro VALUES(:TenDangNhap,:HoTen,:Email,:SoDienThoai,:DiaChi,:hash)",values)); }
    public Map<String,Object> updateProfile(Map<String,Object> values) { return first(db.execute("UPDATE NGUOI_DUNG SET HoTen=:HoTen,Email=:Email,SoDienThoai=:SoDienThoai,DiaChi=:DiaChi OUTPUT INSERTED.HoTen,INSERTED.Email,INSERTED.SoDienThoai,INSERTED.DiaChi WHERE MaNguoiDung=:id",values)); }
}
