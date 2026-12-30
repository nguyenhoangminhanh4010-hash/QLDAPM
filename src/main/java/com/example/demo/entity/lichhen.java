package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng LICH_HEN; tên trường giữ tương thích API và database hiện có. */
public class lichhen {
    private Integer maLichHen;
    private Integer maKhachHang;
    private Integer maThuCung;
    private Integer maNhanVien;
    private String hoTenKhach;
    private String soDienThoai;
    private String email;
    private String diaChi;
    private String tenThuCung;
    private java.time.LocalDateTime ngayHen;
    private String trangThai;
    private String ghiChu;
    private java.time.LocalDateTime ngayTao;

    public lichhen() {}

    public lichhen(Integer maLichHen, Integer maKhachHang, Integer maThuCung, Integer maNhanVien, String hoTenKhach, String soDienThoai, String email, String diaChi, String tenThuCung, java.time.LocalDateTime ngayHen, String trangThai, String ghiChu, java.time.LocalDateTime ngayTao) {
        this.maLichHen = maLichHen;
        this.maKhachHang = maKhachHang;
        this.maThuCung = maThuCung;
        this.maNhanVien = maNhanVien;
        this.hoTenKhach = hoTenKhach;
        this.soDienThoai = soDienThoai;
        this.email = email;
        this.diaChi = diaChi;
        this.tenThuCung = tenThuCung;
        this.ngayHen = ngayHen;
        this.trangThai = trangThai;
        this.ghiChu = ghiChu;
        this.ngayTao = ngayTao;
    }

    @JsonProperty("MaLichHen")
    public Integer getMaLichHen() {
        return maLichHen;
    }

    @JsonProperty("MaLichHen")
    public void setMaLichHen(Integer maLichHen) {
        this.maLichHen = maLichHen;
    }

    @JsonProperty("MaKhachHang")
    public Integer getMaKhachHang() {
        return maKhachHang;
    }

    @JsonProperty("MaKhachHang")
    public void setMaKhachHang(Integer maKhachHang) {
        this.maKhachHang = maKhachHang;
    }

    @JsonProperty("MaThuCung")
    public Integer getMaThuCung() {
        return maThuCung;
    }

    @JsonProperty("MaThuCung")
    public void setMaThuCung(Integer maThuCung) {
        this.maThuCung = maThuCung;
    }

    @JsonProperty("MaNhanVien")
    public Integer getMaNhanVien() {
        return maNhanVien;
    }

    @JsonProperty("MaNhanVien")
    public void setMaNhanVien(Integer maNhanVien) {
        this.maNhanVien = maNhanVien;
    }

    @JsonProperty("HoTenKhach")
    public String getHoTenKhach() {
        return hoTenKhach;
    }

    @JsonProperty("HoTenKhach")
    public void setHoTenKhach(String hoTenKhach) {
        this.hoTenKhach = hoTenKhach;
    }

    @JsonProperty("SoDienThoai")
    public String getSoDienThoai() {
        return soDienThoai;
    }

    @JsonProperty("SoDienThoai")
    public void setSoDienThoai(String soDienThoai) {
        this.soDienThoai = soDienThoai;
    }

    @JsonProperty("Email")
    public String getEmail() {
        return email;
    }

    @JsonProperty("Email")
    public void setEmail(String email) {
        this.email = email;
    }

    @JsonProperty("DiaChi")
    public String getDiaChi() {
        return diaChi;
    }

    @JsonProperty("DiaChi")
    public void setDiaChi(String diaChi) {
        this.diaChi = diaChi;
    }

    @JsonProperty("TenThuCung")
    public String getTenThuCung() {
        return tenThuCung;
    }

    @JsonProperty("TenThuCung")
    public void setTenThuCung(String tenThuCung) {
        this.tenThuCung = tenThuCung;
    }

    @JsonProperty("NgayHen")
    public java.time.LocalDateTime getNgayHen() {
        return ngayHen;
    }

    @JsonProperty("NgayHen")
    public void setNgayHen(java.time.LocalDateTime ngayHen) {
        this.ngayHen = ngayHen;
    }

    @JsonProperty("TrangThai")
    public String getTrangThai() {
        return trangThai;
    }

    @JsonProperty("TrangThai")
    public void setTrangThai(String trangThai) {
        this.trangThai = trangThai;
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
