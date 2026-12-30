package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class thucungRepository {
    private final dulieuRepository database;
    public thucungRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> findOwnedPets(java.util.Map<String,?> params) {
        return database.execute("""
SELECT MaThuCung,AnhDaiDien,TenThuCung,LoaiThuCung,Giong,GioiTinh,CONVERT(varchar(10),NgaySinh,23) AS NgaySinh,CanNang,MauSac,GhiChu FROM THU_CUNG WHERE MaChuNuoi=:owner ORDER BY MaThuCung DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertPet(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THU_CUNG(MaChuNuoi,TenThuCung,LoaiThuCung,Giong,GioiTinh,NgaySinh,CanNang,MauSac,GhiChu) OUTPUT INSERTED.MaThuCung VALUES(:owner,:TenThuCung,:LoaiThuCung,:Giong,:GioiTinh,:NgaySinh,:CanNang,:MauSac,:GhiChu)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> updateOwnedPet(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THU_CUNG SET TenThuCung=:TenThuCung,LoaiThuCung=:LoaiThuCung,Giong=:Giong,GioiTinh=:GioiTinh,NgaySinh=:NgaySinh,CanNang=:CanNang,MauSac=:MauSac,GhiChu=:GhiChu WHERE MaThuCung=:id AND MaChuNuoi=:owner
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> deleteOwnedPet(java.util.Map<String,?> params) {
        return database.execute("""
DELETE FROM THU_CUNG OUTPUT DELETED.AnhDaiDien WHERE MaThuCung=:id AND MaChuNuoi=:owner
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findStaffPets(java.util.Map<String,?> params) {
        return database.execute("""
SELECT p.MaThuCung,p.AnhDaiDien,p.TenThuCung,p.LoaiThuCung,p.Giong,p.GioiTinh,CONVERT(varchar(10),p.NgaySinh,23) AS NgaySinh,p.CanNang,p.MauSac,p.GhiChu,u.HoTen AS TenChuNuoi,u.SoDienThoai FROM THU_CUNG p JOIN NGUOI_DUNG u ON u.MaNguoiDung=p.MaChuNuoi WHERE EXISTS(SELECT 1 FROM LICH_HEN l WHERE l.MaThuCung=p.MaThuCung AND l.MaKhachHang=p.MaChuNuoi) ORDER BY p.MaThuCung DESC
""", params);
    }
}
