package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng THU_CUNG; tên trường giữ tương thích API và database hiện có. */
public class thucung {
    private Integer maThuCung;
    private Integer maChuNuoi;
    private String tenThuCung;
    private String loaiThuCung;
    private String giong;
    private String gioiTinh;
    private java.time.LocalDate ngaySinh;
    private java.math.BigDecimal canNang;
    private String mauSac;
    private String anhDaiDien;
    private String ghiChu;
    private java.time.LocalDateTime ngayTao;

    public thucung() {}

    public thucung(Integer maThuCung, Integer maChuNuoi, String tenThuCung, String loaiThuCung, String giong, String gioiTinh, java.time.LocalDate ngaySinh, java.math.BigDecimal canNang, String mauSac, String anhDaiDien, String ghiChu, java.time.LocalDateTime ngayTao) {
        this.maThuCung = maThuCung;
        this.maChuNuoi = maChuNuoi;
        this.tenThuCung = tenThuCung;
        this.loaiThuCung = loaiThuCung;
        this.giong = giong;
        this.gioiTinh = gioiTinh;
        this.ngaySinh = ngaySinh;
        this.canNang = canNang;
        this.mauSac = mauSac;
        this.anhDaiDien = anhDaiDien;
        this.ghiChu = ghiChu;
        this.ngayTao = ngayTao;
    }

    @JsonProperty("MaThuCung")
    public Integer getMaThuCung() {
        return maThuCung;
    }

    @JsonProperty("MaThuCung")
    public void setMaThuCung(Integer maThuCung) {
        this.maThuCung = maThuCung;
    }

    @JsonProperty("MaChuNuoi")
    public Integer getMaChuNuoi() {
        return maChuNuoi;
    }

    @JsonProperty("MaChuNuoi")
    public void setMaChuNuoi(Integer maChuNuoi) {
        this.maChuNuoi = maChuNuoi;
    }

    @JsonProperty("TenThuCung")
    public String getTenThuCung() {
        return tenThuCung;
    }

    @JsonProperty("TenThuCung")
    public void setTenThuCung(String tenThuCung) {
        this.tenThuCung = tenThuCung;
    }

    @JsonProperty("LoaiThuCung")
    public String getLoaiThuCung() {
        return loaiThuCung;
    }

    @JsonProperty("LoaiThuCung")
    public void setLoaiThuCung(String loaiThuCung) {
        this.loaiThuCung = loaiThuCung;
    }

    @JsonProperty("Giong")
    public String getGiong() {
        return giong;
    }

    @JsonProperty("Giong")
    public void setGiong(String giong) {
        this.giong = giong;
    }

    @JsonProperty("GioiTinh")
    public String getGioiTinh() {
        return gioiTinh;
    }

    @JsonProperty("GioiTinh")
    public void setGioiTinh(String gioiTinh) {
        this.gioiTinh = gioiTinh;
    }

    @JsonProperty("NgaySinh")
    public java.time.LocalDate getNgaySinh() {
        return ngaySinh;
    }

    @JsonProperty("NgaySinh")
    public void setNgaySinh(java.time.LocalDate ngaySinh) {
        this.ngaySinh = ngaySinh;
    }

    @JsonProperty("CanNang")
    public java.math.BigDecimal getCanNang() {
        return canNang;
    }

    @JsonProperty("CanNang")
    public void setCanNang(java.math.BigDecimal canNang) {
        this.canNang = canNang;
    }

    @JsonProperty("MauSac")
    public String getMauSac() {
        return mauSac;
    }

    @JsonProperty("MauSac")
    public void setMauSac(String mauSac) {
        this.mauSac = mauSac;
    }

    @JsonProperty("AnhDaiDien")
    public String getAnhDaiDien() {
        return anhDaiDien;
    }

    @JsonProperty("AnhDaiDien")
    public void setAnhDaiDien(String anhDaiDien) {
        this.anhDaiDien = anhDaiDien;
    }

    @JsonProperty("GhiChu")
    public String getGhiChu() {
        return ghiChu;
    }

    @JsonProperty("GhiChu")
    public void setGhiChu(String ghiChu) {
        this.ghiChu = ghiChu;
    }

    @JsonProperty("NgayTao")
    public java.time.LocalDateTime getNgayTao() {
        return ngayTao;
    }

    @JsonProperty("NgayTao")
    public void setNgayTao(java.time.LocalDateTime ngayTao) {
        this.ngayTao = ngayTao;
    }
}
