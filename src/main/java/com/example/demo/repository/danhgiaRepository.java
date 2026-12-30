package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class danhgiaRepository {
    private final dulieuRepository database;
    public danhgiaRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> publicSummary(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COUNT(*) AS total,COALESCE(AVG(CAST(SoSao AS decimal(5,2))),0) AS average FROM DANH_GIA
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> publicItems(java.util.Map<String,?> params) {
        return database.execute("""
SELECT TOP(12) d.MaDanhGia,d.SoSao,d.NoiDung,d.NgayDanhGia,u.HoTen FROM DANH_GIA d JOIN NGUOI_DUNG u ON u.MaNguoiDung=d.MaKhachHang ORDER BY d.MaDanhGia DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> adminSummary(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COUNT(*) AS total,COALESCE(AVG(CAST(SoSao AS decimal(5,2))),0) AS average,COALESCE(SUM(CASE WHEN SoSao>=4 THEN 1 ELSE 0 END),0) AS positive,COALESCE(SUM(CASE WHEN SoSao<=2 THEN 1 ELSE 0 END),0) AS needsAttention,COALESCE(SUM(CASE WHEN NgayDanhGia>=DATEADD(day,-30,SYSDATETIME()) THEN 1 ELSE 0 END),0) AS last30Days FROM DANH_GIA
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> distribution(java.util.Map<String,?> params) {
        return database.execute("""
SELECT SoSao,COUNT(*) AS total FROM DANH_GIA GROUP BY SoSao ORDER BY SoSao DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> filteredCount(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COUNT(*) AS total FROM DANH_GIA d JOIN NGUOI_DUNG u ON u.MaNguoiDung=d.MaKhachHang JOIN LICH_HEN l ON l.MaLichHen=d.MaLichHen WHERE (:stars IS NULL OR d.SoSao=:stars) AND (:q='' OR u.HoTen LIKE :search ESCAPE '~' OR d.NoiDung LIKE :search ESCAPE '~' OR l.TenThuCung LIKE :search ESCAPE '~')
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> filteredItems(java.util.Map<String,?> params) {
        return database.execute("""
SELECT d.MaDanhGia,d.MaLichHen,d.SoSao,d.NoiDung,d.NgayDanhGia,u.HoTen,l.TenThuCung,l.NgayHen,(SELECT STRING_AGG(s.TenDichVu,N', ') FROM CHI_TIET_LICH_HEN c JOIN DICH_VU s ON s.MaDichVu=c.MaDichVu WHERE c.MaLichHen=d.MaLichHen) AS dichvu FROM DANH_GIA d JOIN NGUOI_DUNG u ON u.MaNguoiDung=d.MaKhachHang JOIN LICH_HEN l ON l.MaLichHen=d.MaLichHen WHERE (:stars IS NULL OR d.SoSao=:stars) AND (:q='' OR u.HoTen LIKE :search ESCAPE '~' OR d.NoiDung LIKE :search ESCAPE '~' OR l.TenThuCung LIKE :search ESCAPE '~') ORDER BY d.NgayDanhGia DESC,d.MaDanhGia DESC OFFSET :offset ROWS FETCH NEXT 20 ROWS ONLY
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> eligibleBookings(java.util.Map<String,?> params) {
        return database.execute("""
SELECT l.*,(SELECT t.TrangThai FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS TrangThaiThanhToan,(SELECT t.MaThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS MaThanhToan,(SELECT t.NgayThanhToan FROM THANH_TOAN t WHERE t.MaLichHen=l.MaLichHen) AS NgayThanhToan,(SELECT u.HoTen FROM NHAN_VIEN n JOIN NGUOI_DUNG u ON u.MaNguoiDung=n.MaNguoiDung WHERE n.MaNhanVien=l.MaNhanVien) AS TenNhanVien,(SELECT d.MaDanhGia FROM DANH_GIA d WHERE d.MaLichHen=l.MaLichHen) AS MaDanhGia,p.LoaiThuCung,p.Giong,p.CanNang,p.GhiChu AS LuuYThuCung,(SELECT SUM(c.ThanhTien) FROM CHI_TIET_LICH_HEN c WHERE c.MaLichHen=l.MaLichHen) AS SoTien,(SELECT STRING_AGG(d.TenDichVu,N', ') FROM CHI_TIET_LICH_HEN c JOIN DICH_VU d ON c.MaDichVu=d.MaDichVu WHERE c.MaLichHen=l.MaLichHen) AS dichvu FROM LICH_HEN l LEFT JOIN THU_CUNG p ON p.MaThuCung=l.MaThuCung WHERE l.MaKhachHang=:id AND l.TrangThai='hoan_thanh' AND NOT EXISTS(SELECT 1 FROM DANH_GIA d WHERE d.MaLichHen=l.MaLichHen) ORDER BY l.NgayHen DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findBookingForUpdate(java.util.Map<String,?> params) {
        return database.execute("""
SELECT MaKhachHang,TrangThai FROM LICH_HEN WITH(UPDLOCK,HOLDLOCK) WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findExisting(java.util.Map<String,?> params) {
        return database.execute("""
SELECT MaDanhGia FROM DANH_GIA WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertReview(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO DANH_GIA(MaKhachHang,MaLichHen,SoSao,NoiDung) OUTPUT INSERTED.MaDanhGia VALUES(:owner,:MaLichHen,:SoSao,:NoiDung)
""", params);
    }
}
