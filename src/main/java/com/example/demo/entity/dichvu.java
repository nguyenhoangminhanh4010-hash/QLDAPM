package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng DICH_VU; tên trường giữ tương thích API và database hiện có. */
public class dichvu {
    private Integer maDichVu;
    private String tenDichVu;
    private String moTa;
    private java.math.BigDecimal gia;
    private Integer thoiLuongPhut;
    private String hinhAnh;
    private Boolean trangThai;
    private java.time.LocalDateTime ngayTao;

    public dichvu() {}

    public dichvu(Integer maDichVu, String tenDichVu, String moTa, java.math.BigDecimal gia, Integer thoiLuongPhut, String hinhAnh, Boolean trangThai, java.time.LocalDateTime ngayTao) {
        this.maDichVu = maDichVu;
        this.tenDichVu = tenDichVu;
        this.moTa = moTa;
        this.gia = gia;
        this.thoiLuongPhut = thoiLuongPhut;
        this.hinhAnh = hinhAnh;
        this.trangThai = trangThai;
        this.ngayTao = ngayTao;
    }

    @JsonProperty("MaDichVu")
    public Integer getMaDichVu() {
        return maDichVu;
    }

    @JsonProperty("MaDichVu")
    public void setMaDichVu(Integer maDichVu) {
        this.maDichVu = maDichVu;
    }

    @JsonProperty("TenDichVu")
    public String getTenDichVu() {
        return tenDichVu;
    }

    @JsonProperty("TenDichVu")
    public void setTenDichVu(String tenDichVu) {
        this.tenDichVu = tenDichVu;
    }

    @JsonProperty("MoTa")
    public String getMoTa() {
        return moTa;
    }

    @JsonProperty("MoTa")
    public void setMoTa(String moTa) {
        this.moTa = moTa;
    }

    @JsonProperty("Gia")
    public java.math.BigDecimal getGia() {
        return gia;
    }

    @JsonProperty("Gia")
    public void setGia(java.math.BigDecimal gia) {
        this.gia = gia;
    }

    @JsonProperty("ThoiLuongPhut")
    public Integer getThoiLuongPhut() {
        return thoiLuongPhut;
    }

    @JsonProperty("ThoiLuongPhut")
    public void setThoiLuongPhut(Integer thoiLuongPhut) {
        this.thoiLuongPhut = thoiLuongPhut;
    }

    @JsonProperty("HinhAnh")
    public String getHinhAnh() {
        return hinhAnh;
    }

    @JsonProperty("HinhAnh")
    public void setHinhAnh(String hinhAnh) {
        this.hinhAnh = hinhAnh;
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
