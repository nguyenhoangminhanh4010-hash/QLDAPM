package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng NGUOI_DUNG; tên trường giữ tương thích API và database hiện có. */
public class nguoidung {
    private Integer maNguoiDung;
    private String tenDangNhap;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String matKhauHash;
    private String diaChi;
    private String vaiTro;
    private String anhDaiDien;
    private Boolean trangThai;
    private java.time.LocalDateTime ngayTao;

    public nguoidung() {}

    public nguoidung(Integer maNguoiDung, String tenDangNhap, String hoTen, String email, String soDienThoai, String matKhauHash, String diaChi, String vaiTro, String anhDaiDien, Boolean trangThai, java.time.LocalDateTime ngayTao) {
        this.maNguoiDung = maNguoiDung;
        this.tenDangNhap = tenDangNhap;
        this.hoTen = hoTen;
        this.email = email;
        this.soDienThoai = soDienThoai;
        this.matKhauHash = matKhauHash;
        this.diaChi = diaChi;
        this.vaiTro = vaiTro;
        this.anhDaiDien = anhDaiDien;
        this.trangThai = trangThai;
        this.ngayTao = ngayTao;
    }

    @JsonProperty("MaNguoiDung")
    public Integer getMaNguoiDung() {
        return maNguoiDung;
    }

    @JsonProperty("MaNguoiDung")
    public void setMaNguoiDung(Integer maNguoiDung) {
        this.maNguoiDung = maNguoiDung;
    }

    @JsonProperty("TenDangNhap")
    public String getTenDangNhap() {
        return tenDangNhap;
    }

    @JsonProperty("TenDangNhap")
    public void setTenDangNhap(String tenDangNhap) {
        this.tenDangNhap = tenDangNhap;
    }

    @JsonProperty("HoTen")
    public String getHoTen() {
        return hoTen;
    }

    @JsonProperty("HoTen")
    public void setHoTen(String hoTen) {
        this.hoTen = hoTen;
    }

    @JsonProperty("Email")
    public String getEmail() {
        return email;
    }

    @JsonProperty("Email")
    public void setEmail(String email) {
        this.email = email;
    }

    @JsonProperty("SoDienThoai")
    public String getSoDienThoai() {
        return soDienThoai;
    }

    @JsonProperty("SoDienThoai")
    public void setSoDienThoai(String soDienThoai) {
        this.soDienThoai = soDienThoai;
    }

    @JsonProperty("MatKhauHash")
    public String getMatKhauHash() {
        return matKhauHash;
    }

    @JsonProperty("MatKhauHash")
    public void setMatKhauHash(String matKhauHash) {
        this.matKhauHash = matKhauHash;
    }

    @JsonProperty("DiaChi")
    public String getDiaChi() {
        return diaChi;
    }

    @JsonProperty("DiaChi")
    public void setDiaChi(String diaChi) {
        this.diaChi = diaChi;
    }

    @JsonProperty("VaiTro")
    public String getVaiTro() {
        return vaiTro;
    }

    @JsonProperty("VaiTro")
    public void setVaiTro(String vaiTro) {
        this.vaiTro = vaiTro;
    }

    @JsonProperty("AnhDaiDien")
    public String getAnhDaiDien() {
        return anhDaiDien;
    }

    @JsonProperty("AnhDaiDien")
    public void setAnhDaiDien(String anhDaiDien) {
        this.anhDaiDien = anhDaiDien;
    }

    @JsonProperty("TrangThai")
    public Boolean getTrangThai() {
        return trangThai;
    }

    @JsonProperty("TrangThai")
    public void setTrangThai(Boolean trangThai) {
        this.trangThai = trangThai;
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
