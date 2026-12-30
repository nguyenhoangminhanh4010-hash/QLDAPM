package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class nhanvienRepository {
    private final dulieuRepository database;
    public nhanvienRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> findProfile(java.util.Map<String,?> params) {
        return database.execute("""
SELECT u.HoTen,u.Email,u.SoDienThoai,u.DiaChi,u.TenDangNhap,u.VaiTro,n.MaNhanVien,n.ChucVu,CONVERT(varchar(10),n.NgayVaoLam,23) AS NgayVaoLam FROM NGUOI_DUNG u LEFT JOIN NHAN_VIEN n ON n.MaNguoiDung=u.MaNguoiDung WHERE u.MaNguoiDung=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findAll(java.util.Map<String,?> params) {
        return database.execute("""
SELECT n.MaNhanVien,n.MaNguoiDung,n.ChucVu,CONVERT(varchar(10),n.NgayVaoLam,23) AS NgayVaoLam,n.Luong,n.GhiChu,u.TenDangNhap,u.HoTen,u.Email,u.SoDienThoai,u.DiaChi,u.TrangThai FROM NHAN_VIEN n JOIN NGUOI_DUNG u ON u.MaNguoiDung=n.MaNguoiDung ORDER BY u.TrangThai DESC,n.MaNhanVien DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertUser(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO NGUOI_DUNG(TenDangNhap,HoTen,Email,SoDienThoai,DiaChi,MatKhauHash,VaiTro,TrangThai) OUTPUT INSERTED.MaNguoiDung VALUES(:TenDangNhap,:HoTen,:Email,:SoDienThoai,:DiaChi,:hash,'nhan_vien',:TrangThai)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertStaff(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO NHAN_VIEN(MaNguoiDung,ChucVu,NgayVaoLam,Luong,GhiChu) OUTPUT INSERTED.MaNhanVien VALUES(:uid,:ChucVu,:NgayVaoLam,:Luong,:GhiChu)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findUserForUpdate(java.util.Map<String,?> params) {
        return database.execute("""
SELECT MaNguoiDung FROM NHAN_VIEN WITH (UPDLOCK,HOLDLOCK) WHERE MaNhanVien=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> updateUser(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE NGUOI_DUNG SET HoTen=:HoTen,Email=:Email,SoDienThoai=:SoDienThoai,DiaChi=:DiaChi,TrangThai=:TrangThai WHERE MaNguoiDung=:uid
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> updatePassword(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE NGUOI_DUNG SET MatKhauHash=:hash WHERE MaNguoiDung=:uid
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> updateStaff(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE NHAN_VIEN SET ChucVu=:ChucVu,NgayVaoLam=:NgayVaoLam,Luong=:Luong,GhiChu=:GhiChu WHERE MaNhanVien=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> disableStaff(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE u SET TrangThai=0 FROM NGUOI_DUNG u JOIN NHAN_VIEN n ON n.MaNguoiDung=u.MaNguoiDung WHERE n.MaNhanVien=:id
""", params);
    }
}
