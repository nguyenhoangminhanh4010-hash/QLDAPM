package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class lichhenRepository {
    private final dulieuRepository database;
    public lichhenRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> ensureNotificationColumns(java.util.Map<String,?> params) {
        return database.execute("""
IF COL_LENGTH('THONG_BAO','SuKienKey') IS NULL ALTER TABLE THONG_BAO ADD SuKienKey VARCHAR(150) NULL;
 IF COL_LENGTH('THONG_BAO','MaLichHen') IS NULL ALTER TABLE THONG_BAO ADD MaLichHen INT NULL;
 IF COL_LENGTH('THONG_BAO','Loai') IS NULL ALTER TABLE THONG_BAO ADD Loai VARCHAR(30) NULL;
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> ensureNotificationIndex(java.util.Map<String,?> params) {
        return database.execute("""
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='UX_THONGBAO_SUKIEN') CREATE UNIQUE INDEX UX_THONGBAO_SUKIEN ON THONG_BAO(SuKienKey) WHERE SuKienKey IS NOT NULL;
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertReminders(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THONG_BAO(MaNguoiDung,TieuDe,NoiDung,MaLichHen,Loai,SuKienKey)
   SELECT l.MaKhachHang,N'Nhắc lịch hẹn tại MiaPetSpa',CONCAT(N'Bạn có lịch chăm sóc cho ',l.TenThuCung,N' lúc ',CONVERT(varchar(5),l.NgayHen,108),N' ngày ',CONVERT(varchar(10),l.NgayHen,103),N'. Mã lịch #',l.MaLichHen,N'. Hẹn gặp bạn và bé tại MiaPetSpa!'),l.MaLichHen,'nhac_lich',CONCAT('nhac_lich:',l.MaLichHen,':',CONVERT(varchar(33),l.NgayHen,126))
   FROM LICH_HEN l JOIN NGUOI_DUNG u ON u.MaNguoiDung=l.MaKhachHang
   WHERE l.TrangThai='da_xac_nhan' AND u.TrangThai=1 AND l.NgayHen>:now AND l.NgayHen<=DATEADD(hour,2,:now) AND (:bookingId IS NULL OR l.MaLichHen=:bookingId)
   AND NOT EXISTS(SELECT 1 FROM THONG_BAO t WITH(UPDLOCK,HOLDLOCK) WHERE t.SuKienKey=CONCAT('nhac_lich:',l.MaLichHen,':',CONVERT(varchar(33),l.NgayHen,126)))
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findBookingForUpdate(java.util.Map<String,?> params) {
        return database.execute("""
SELECT * FROM LICH_HEN WITH(UPDLOCK,HOLDLOCK) WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> updateStatus(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE LICH_HEN SET TrangThai=:status,MaNhanVien=COALESCE(MaNhanVien,:staff) WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertStatusNotification(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THONG_BAO(MaNguoiDung,TieuDe,NoiDung,MaLichHen,Loai,SuKienKey) VALUES(:owner,:title,:message,:id,:type,:key)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findOwnedPet(java.util.Map<String,?> params) {
        return database.execute("""
SELECT TenThuCung FROM THU_CUNG WITH (UPDLOCK,HOLDLOCK) WHERE MaThuCung=:pet AND MaChuNuoi=:owner
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findActivePetBookingAtTime(java.util.Map<String,?> params) {
        return database.execute("""
SELECT TOP (1) MaLichHen FROM LICH_HEN WITH (UPDLOCK,HOLDLOCK)
WHERE MaThuCung=:pet AND NgayHen=:date AND TrangThai<>'da_huy'
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findAvailableServices(java.util.Map<String,?> params) {
        return database.execute("""
SELECT MaDichVu,Gia FROM DICH_VU WITH (HOLDLOCK) WHERE TrangThai=1 AND MaDichVu IN (:ids)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertBooking(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO LICH_HEN(MaKhachHang,MaThuCung,HoTenKhach,SoDienThoai,Email,DiaChi,TenThuCung,NgayHen,GhiChu) OUTPUT INSERTED.MaLichHen VALUES(:customer,:pet,:HoTenKhach,:SoDienThoai,:Email,:DiaChi,:TenThuCung,:date,:GhiChu)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertDetail(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO CHI_TIET_LICH_HEN(MaLichHen,MaDichVu,DonGia) VALUES(:id,:service,:price)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findMine(java.util.Map<String,?> params) {
        return database.execute("""
SELECT l.*,(SELECT t.TrangThai FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS TrangThaiThanhToan,(SELECT t.MaThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS MaThanhToan,(SELECT t.NgayThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS NgayThanhToan,(SELECT u.HoTen FROM NHAN_VIEN n JOIN NGUOI_DUNG u ON u.MaNguoiDung=n.MaNguoiDung WHERE n.MaNhanVien=l.MaNhanVien) AS TenNhanVien,(SELECT d.MaDanhGia FROM DANH_GIA d WHERE d.MaLichHen=l.MaLichHen) AS MaDanhGia,p.LoaiThuCung,p.Giong,p.CanNang,p.GhiChu AS LuuYThuCung,(SELECT SUM(c.ThanhTien) FROM CHI_TIET_LICH_HEN c WHERE c.MaLichHen=l.MaLichHen) AS SoTien,(SELECT STRING_AGG(d.TenDichVu,N', ') FROM CHI_TIET_LICH_HEN c JOIN DICH_VU d ON c.MaDichVu=d.MaDichVu WHERE c.MaLichHen=l.MaLichHen) AS dichvu FROM LICH_HEN l LEFT JOIN THU_CUNG p ON p.MaThuCung=l.MaThuCung WHERE l.MaKhachHang=:id ORDER BY l.NgayHen DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findAll(java.util.Map<String,?> params) {
        return database.execute("""
SELECT l.*,(SELECT t.TrangThai FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS TrangThaiThanhToan,(SELECT t.MaThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS MaThanhToan,(SELECT t.NgayThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS NgayThanhToan,(SELECT u.HoTen FROM NHAN_VIEN n JOIN NGUOI_DUNG u ON u.MaNguoiDung=n.MaNguoiDung WHERE n.MaNhanVien=l.MaNhanVien) AS TenNhanVien,(SELECT d.MaDanhGia FROM DANH_GIA d WHERE d.MaLichHen=l.MaLichHen) AS MaDanhGia,p.LoaiThuCung,p.Giong,p.CanNang,p.GhiChu AS LuuYThuCung,(SELECT SUM(c.ThanhTien) FROM CHI_TIET_LICH_HEN c WHERE c.MaLichHen=l.MaLichHen) AS SoTien,(SELECT STRING_AGG(d.TenDichVu,N', ') FROM CHI_TIET_LICH_HEN c JOIN DICH_VU d ON c.MaDichVu=d.MaDichVu WHERE c.MaLichHen=l.MaLichHen) AS dichvu FROM LICH_HEN l LEFT JOIN THU_CUNG p ON p.MaThuCung=l.MaThuCung ORDER BY l.NgayHen DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findStaff(java.util.Map<String,?> params) {
        return database.execute("""
SELECT l.*,(SELECT t.TrangThai FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS TrangThaiThanhToan,(SELECT t.MaThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS MaThanhToan,(SELECT t.NgayThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS NgayThanhToan,(SELECT u.HoTen FROM NHAN_VIEN n JOIN NGUOI_DUNG u ON u.MaNguoiDung=n.MaNguoiDung WHERE n.MaNhanVien=l.MaNhanVien) AS TenNhanVien,(SELECT d.MaDanhGia FROM DANH_GIA d WHERE d.MaLichHen=l.MaLichHen) AS MaDanhGia,p.LoaiThuCung,p.Giong,p.CanNang,p.GhiChu AS LuuYThuCung,(SELECT SUM(c.ThanhTien) FROM CHI_TIET_LICH_HEN c WHERE c.MaLichHen=l.MaLichHen) AS SoTien,(SELECT STRING_AGG(d.TenDichVu,N', ') FROM CHI_TIET_LICH_HEN c JOIN DICH_VU d ON c.MaDichVu=d.MaDichVu WHERE c.MaLichHen=l.MaLichHen) AS dichvu FROM LICH_HEN l LEFT JOIN THU_CUNG p ON p.MaThuCung=l.MaThuCung ORDER BY l.NgayHen DESC
""", params);
    }
}
