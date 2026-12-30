package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class thanhtoanRepository {
    private final dulieuRepository database;
    public thanhtoanRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> ensureTable(java.util.Map<String,?> params) {
        return database.execute("""
IF OBJECT_ID('THANH_TOAN') IS NULL CREATE TABLE THANH_TOAN(
  MaThanhToan INT IDENTITY PRIMARY KEY,MaLichHen INT NOT NULL UNIQUE REFERENCES LICH_HEN(MaLichHen),
  SoTien DECIMAL(18,2) NOT NULL CHECK(SoTien>=0),PhuongThuc VARCHAR(30) NOT NULL DEFAULT 'tien_mat',
  TrangThai VARCHAR(30) NOT NULL DEFAULT 'chua_thanh_toan' CHECK(TrangThai IN ('chua_thanh_toan','da_thanh_toan','hoan_tien')),
  NgayThanhToan DATETIME2 NULL,GhiChu NVARCHAR(MAX));
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> ensureColumns(java.util.Map<String,?> params) {
        return database.execute("""
IF COL_LENGTH('THANH_TOAN','MaNguoiThu') IS NULL ALTER TABLE THANH_TOAN ADD MaNguoiThu INT NULL REFERENCES NGUOI_DUNG(MaNguoiDung);
  IF COL_LENGTH('THANH_TOAN','LaGiaLap') IS NULL ALTER TABLE THANH_TOAN ADD LaGiaLap BIT NOT NULL DEFAULT 1;
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertMissingInvoices(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THANH_TOAN(MaLichHen,SoTien,PhuongThuc,TrangThai,LaGiaLap,GhiChu)
   SELECT l.MaLichHen,SUM(c.ThanhTien),'tien_mat','chua_thanh_toan',1,N'Thanh toán trực tiếp tại cửa hàng (giả lập).'
   FROM LICH_HEN l JOIN CHI_TIET_LICH_HEN c ON c.MaLichHen=l.MaLichHen WHERE l.TrangThai='hoan_thanh'
   AND NOT EXISTS(SELECT 1 FROM THANH_TOAN t WITH(UPDLOCK,HOLDLOCK) WHERE t.MaLichHen=l.MaLichHen) GROUP BY l.MaLichHen
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findInvoiceForUpdate(java.util.Map<String,?> params) {
        return database.execute("""
SELECT * FROM THANH_TOAN WITH(UPDLOCK,HOLDLOCK) WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> invoiceDetails(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COUNT(*) AS total,SUM(ThanhTien) AS amount FROM CHI_TIET_LICH_HEN WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertInvoice(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THANH_TOAN(MaLichHen,SoTien,PhuongThuc,TrangThai,LaGiaLap,GhiChu) OUTPUT INSERTED.* VALUES(:id,:amount,'tien_mat','chua_thanh_toan',1,N'Thanh toán tiền mặt tại cửa hàng (giả lập).')
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findBookingForUpdate(java.util.Map<String,?> params) {
        return database.execute("""
SELECT * FROM LICH_HEN WITH(UPDLOCK,HOLDLOCK) WHERE MaLichHen=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> collectPayment(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THANH_TOAN SET TrangThai='da_thanh_toan',PhuongThuc='tien_mat',NgayThanhToan=SYSDATETIME(),MaNguoiThu=:actor,LaGiaLap=1,GhiChu=N'Giả lập thanh toán tiền mặt thành công tại cửa hàng. Không phát sinh giao dịch thật.' OUTPUT INSERTED.* WHERE MaThanhToan=:paymentId
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> insertPaymentNotification(java.util.Map<String,?> params) {
        return database.execute("""
INSERT INTO THONG_BAO(MaNguoiDung,TieuDe,NoiDung,MaLichHen,Loai,SuKienKey) VALUES(:owner,N'Thanh toán đã được ghi nhận (giả lập)',:message,:id,'thanh_toan',:key)
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> revenueSummary(java.util.Map<String,?> params) {
        return database.execute("""
SELECT
  COALESCE(SUM(CASE WHEN t.TrangThai='da_thanh_toan' THEN t.SoTien ELSE 0 END),0) AS totalRevenue,
  COALESCE(SUM(CASE WHEN t.TrangThai='da_thanh_toan' AND CAST(t.NgayThanhToan AS date)=CAST(SYSDATETIME() AS date) THEN t.SoTien ELSE 0 END),0) AS todayRevenue,
  COALESCE(SUM(CASE WHEN t.TrangThai='da_thanh_toan' AND YEAR(t.NgayThanhToan)=YEAR(SYSDATETIME()) AND MONTH(t.NgayThanhToan)=MONTH(SYSDATETIME()) THEN t.SoTien ELSE 0 END),0) AS monthRevenue,
  COALESCE(SUM(CASE WHEN t.TrangThai='chua_thanh_toan' THEN t.SoTien ELSE 0 END),0) AS outstanding,
  COALESCE(SUM(CASE WHEN t.TrangThai='chua_thanh_toan' THEN 1 ELSE 0 END),0) AS unpaidCount
  FROM THANH_TOAN t JOIN LICH_HEN l ON l.MaLichHen=t.MaLichHen WHERE l.TrangThai='hoan_thanh'
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> revenuePeriod(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COALESCE(SUM(t.SoTien),0) AS revenue,COUNT(*) AS paidCount FROM THANH_TOAN t JOIN LICH_HEN l ON l.MaLichHen=t.MaLichHen WHERE t.TrangThai='da_thanh_toan' AND l.TrangThai='hoan_thanh' AND t.NgayThanhToan>=CAST(:from AS date) AND t.NgayThanhToan<DATEADD(day,1,CAST(:to AS date))
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> revenueDaily(java.util.Map<String,?> params) {
        return database.execute("""
SELECT CONVERT(varchar(10),t.NgayThanhToan,23) AS day,SUM(t.SoTien) AS revenue,COUNT(*) AS count FROM THANH_TOAN t JOIN LICH_HEN l ON l.MaLichHen=t.MaLichHen WHERE t.TrangThai='da_thanh_toan' AND l.TrangThai='hoan_thanh' AND t.NgayThanhToan>=CAST(:from AS date) AND t.NgayThanhToan<DATEADD(day,1,CAST(:to AS date)) GROUP BY CONVERT(varchar(10),t.NgayThanhToan,23) ORDER BY day DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> revenueReceipts(java.util.Map<String,?> params) {
        return database.execute("""
SELECT t.*,l.HoTenKhach,l.SoDienThoai,l.TenThuCung,l.NgayHen,l.MaNhanVien,u.HoTen AS NguoiThu FROM THANH_TOAN t JOIN LICH_HEN l ON l.MaLichHen=t.MaLichHen LEFT JOIN NGUOI_DUNG u ON u.MaNguoiDung=t.MaNguoiThu WHERE l.TrangThai='hoan_thanh' AND t.TrangThai='da_thanh_toan' AND t.NgayThanhToan>=CAST(:from AS date) AND t.NgayThanhToan<DATEADD(day,1,CAST(:to AS date)) ORDER BY t.NgayThanhToan DESC,t.MaThanhToan DESC OFFSET 0 ROWS FETCH NEXT 100 ROWS ONLY
""", params);
    }
}
