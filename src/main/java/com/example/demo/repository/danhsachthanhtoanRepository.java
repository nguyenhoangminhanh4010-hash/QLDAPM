package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class danhsachthanhtoanRepository {
    private final dulieuRepository database;
    public danhsachthanhtoanRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> findCompletedPayments(java.util.Map<String,?> params) {
        return database.execute("""
SELECT t.*,l.HoTenKhach,l.SoDienThoai,l.TenThuCung,l.NgayHen,l.MaNhanVien,u.HoTen AS NguoiThu FROM THANH_TOAN t JOIN LICH_HEN l ON l.MaLichHen=t.MaLichHen LEFT JOIN NGUOI_DUNG u ON u.MaNguoiDung=t.MaNguoiThu WHERE l.TrangThai='hoan_thanh' ORDER BY CASE WHEN t.TrangThai='chua_thanh_toan' THEN 0 ELSE 1 END,t.MaThanhToan DESC
""", params);
    }
}
