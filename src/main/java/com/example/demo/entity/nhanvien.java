package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng NHAN_VIEN; tên trường giữ tương thích API và database hiện có. */
public class nhanvien {
    private Integer maNhanVien;
    private Integer maNguoiDung;
    private String chucVu;
    private java.time.LocalDate ngayVaoLam;
    private java.math.BigDecimal luong;
    private String ghiChu;

    public nhanvien() {}

    public nhanvien(Integer maNhanVien, Integer maNguoiDung, String chucVu, java.time.LocalDate ngayVaoLam, java.math.BigDecimal luong, String ghiChu) {
        this.maNhanVien = maNhanVien;
        this.maNguoiDung = maNguoiDung;
        this.chucVu = chucVu;
        this.ngayVaoLam = ngayVaoLam;
        this.luong = luong;
        this.ghiChu = ghiChu;
    }

    @JsonProperty("MaNhanVien")
    public Integer getMaNhanVien() {
        return maNhanVien;
    }

    @JsonProperty("MaNhanVien")
    public void setMaNhanVien(Integer maNhanVien) {
        this.maNhanVien = maNhanVien;
    }

    @JsonProperty("MaNguoiDung")
    public Integer getMaNguoiDung() {
        return maNguoiDung;
    }

    @JsonProperty("MaNguoiDung")
    public void setMaNguoiDung(Integer maNguoiDung) {
        this.maNguoiDung = maNguoiDung;
    }

    @JsonProperty("ChucVu")
    public String getChucVu() {
        return chucVu;
    }

    @JsonProperty("ChucVu")
    public void setChucVu(String chucVu) {
        this.chucVu = chucVu;
    }

    @JsonProperty("NgayVaoLam")
    public java.time.LocalDate getNgayVaoLam() {
        return ngayVaoLam;
    }

    @JsonProperty("NgayVaoLam")
    public void setNgayVaoLam(java.time.LocalDate ngayVaoLam) {
        this.ngayVaoLam = ngayVaoLam;
    }

    @JsonProperty("Luong")
    public java.math.BigDecimal getLuong() {
        return luong;
    }

    @JsonProperty("Luong")
    public void setLuong(java.math.BigDecimal luong) {
        this.luong = luong;
    }

    @JsonProperty("GhiChu")
    public String getGhiChu() {
        return ghiChu;
    }

    @JsonProperty("GhiChu")
    public void setGhiChu(String ghiChu) {
        this.ghiChu = ghiChu;
    }
}
