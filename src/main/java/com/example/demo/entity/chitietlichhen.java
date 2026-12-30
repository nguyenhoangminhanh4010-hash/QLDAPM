package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng CHI_TIET_LICH_HEN; tên trường giữ tương thích API và database hiện có. */
public class chitietlichhen {
    private Integer maChiTiet;
    private Integer maLichHen;
    private Integer maDichVu;
    private java.math.BigDecimal donGia;
    private Integer soLuong;
    private java.math.BigDecimal thanhTien;

    public chitietlichhen() {}

    public chitietlichhen(Integer maChiTiet, Integer maLichHen, Integer maDichVu, java.math.BigDecimal donGia, Integer soLuong, java.math.BigDecimal thanhTien) {
        this.maChiTiet = maChiTiet;
        this.maLichHen = maLichHen;
        this.maDichVu = maDichVu;
        this.donGia = donGia;
        this.soLuong = soLuong;
        this.thanhTien = thanhTien;
    }

    @JsonProperty("MaChiTiet")
    public Integer getMaChiTiet() {
        return maChiTiet;
    }

    @JsonProperty("MaChiTiet")
    public void setMaChiTiet(Integer maChiTiet) {
        this.maChiTiet = maChiTiet;
    }

    @JsonProperty("MaLichHen")
    public Integer getMaLichHen() {
        return maLichHen;
    }

    @JsonProperty("MaLichHen")
    public void setMaLichHen(Integer maLichHen) {
        this.maLichHen = maLichHen;
    }

    @JsonProperty("MaDichVu")
    public Integer getMaDichVu() {
        return maDichVu;
    }

    @JsonProperty("MaDichVu")
    public void setMaDichVu(Integer maDichVu) {
        this.maDichVu = maDichVu;
    }

    @JsonProperty("DonGia")
    public java.math.BigDecimal getDonGia() {
        return donGia;
    }

    @JsonProperty("DonGia")
    public void setDonGia(java.math.BigDecimal donGia) {
        this.donGia = donGia;
    }

    @JsonProperty("SoLuong")
    public Integer getSoLuong() {
        return soLuong;
    }

    @JsonProperty("SoLuong")
    public void setSoLuong(Integer soLuong) {
        this.soLuong = soLuong;
    }

    @JsonProperty("ThanhTien")
    public java.math.BigDecimal getThanhTien() {
        return thanhTien;
    }

    @JsonProperty("ThanhTien")
    public void setThanhTien(java.math.BigDecimal thanhTien) {
        this.thanhTien = thanhTien;
    }
}
