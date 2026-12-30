package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng THANH_TOAN; tên trường giữ tương thích API và database hiện có. */
public class thanhtoan {
    private Integer maThanhToan;
    private Integer maLichHen;
    private java.math.BigDecimal soTien;
    private String phuongThuc;
    private String trangThai;
    private java.time.LocalDateTime ngayThanhToan;
    private String ghiChu;
    private Integer maNguoiThu;
    private Boolean laGiaLap;

    public thanhtoan() {}

    public thanhtoan(Integer maThanhToan, Integer maLichHen, java.math.BigDecimal soTien, String phuongThuc, String trangThai, java.time.LocalDateTime ngayThanhToan, String ghiChu, Integer maNguoiThu, Boolean laGiaLap) {
        this.maThanhToan = maThanhToan;
        this.maLichHen = maLichHen;
        this.soTien = soTien;
        this.phuongThuc = phuongThuc;
        this.trangThai = trangThai;
        this.ngayThanhToan = ngayThanhToan;
        this.ghiChu = ghiChu;
        this.maNguoiThu = maNguoiThu;
        this.laGiaLap = laGiaLap;
    }

    @JsonProperty("MaThanhToan")
    public Integer getMaThanhToan() {
        return maThanhToan;
    }

    @JsonProperty("MaThanhToan")
    public void setMaThanhToan(Integer maThanhToan) {
        this.maThanhToan = maThanhToan;
    }

    @JsonProperty("MaLichHen")
    public Integer getMaLichHen() {
        return maLichHen;
    }

    @JsonProperty("MaLichHen")
    public void setMaLichHen(Integer maLichHen) {
        this.maLichHen = maLichHen;
    }

    @JsonProperty("SoTien")
    public java.math.BigDecimal getSoTien() {
        return soTien;
    }

    @JsonProperty("SoTien")
    public void setSoTien(java.math.BigDecimal soTien) {
        this.soTien = soTien;
    }

    @JsonProperty("PhuongThuc")
    public String getPhuongThuc() {
        return phuongThuc;
    }

    @JsonProperty("PhuongThuc")
    public void setPhuongThuc(String phuongThuc) {
        this.phuongThuc = phuongThuc;
    }

    @JsonProperty("TrangThai")
    public String getTrangThai() {
        return trangThai;
    }

    @JsonProperty("TrangThai")
    public void setTrangThai(String trangThai) {
        this.trangThai = trangThai;
    }

    @JsonProperty("NgayThanhToan")
    public java.time.LocalDateTime getNgayThanhToan() {
        return ngayThanhToan;
    }

    @JsonProperty("NgayThanhToan")
    public void setNgayThanhToan(java.time.LocalDateTime ngayThanhToan) {
        this.ngayThanhToan = ngayThanhToan;
    }

    @JsonProperty("GhiChu")
    public String getGhiChu() {
        return ghiChu;
    }

    @JsonProperty("GhiChu")
    public void setGhiChu(String ghiChu) {
        this.ghiChu = ghiChu;
    }

    @JsonProperty("MaNguoiThu")
    public Integer getMaNguoiThu() {
        return maNguoiThu;
    }

    @JsonProperty("MaNguoiThu")
    public void setMaNguoiThu(Integer maNguoiThu) {
        this.maNguoiThu = maNguoiThu;
    }

    @JsonProperty("LaGiaLap")
    public Boolean getLaGiaLap() {
        return laGiaLap;
    }

    @JsonProperty("LaGiaLap")
    public void setLaGiaLap(Boolean laGiaLap) {
        this.laGiaLap = laGiaLap;
    }
}
