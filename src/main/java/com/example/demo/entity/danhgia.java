package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng DANH_GIA; tên trường giữ tương thích API và database hiện có. */
public class danhgia {
    private Integer maDanhGia;
    private Integer maKhachHang;
    private Integer maLichHen;
    private Integer soSao;
    private String noiDung;
    private java.time.LocalDateTime ngayDanhGia;

    public danhgia() {}

    public danhgia(Integer maDanhGia, Integer maKhachHang, Integer maLichHen, Integer soSao, String noiDung, java.time.LocalDateTime ngayDanhGia) {
        this.maDanhGia = maDanhGia;
        this.maKhachHang = maKhachHang;
        this.maLichHen = maLichHen;
        this.soSao = soSao;
        this.noiDung = noiDung;
        this.ngayDanhGia = ngayDanhGia;
    }

    @JsonProperty("MaDanhGia")
    public Integer getMaDanhGia() {
        return maDanhGia;
    }

    @JsonProperty("MaDanhGia")
    public void setMaDanhGia(Integer maDanhGia) {
        this.maDanhGia = maDanhGia;
    }

    @JsonProperty("MaKhachHang")
    public Integer getMaKhachHang() {
        return maKhachHang;
    }

    @JsonProperty("MaKhachHang")
    public void setMaKhachHang(Integer maKhachHang) {
        this.maKhachHang = maKhachHang;
    }

    @JsonProperty("MaLichHen")
    public Integer getMaLichHen() {
        return maLichHen;
    }

    @JsonProperty("MaLichHen")
    public void setMaLichHen(Integer maLichHen) {
        this.maLichHen = maLichHen;
    }

    @JsonProperty("SoSao")
    public Integer getSoSao() {
        return soSao;
    }

    @JsonProperty("SoSao")
    public void setSoSao(Integer soSao) {
        this.soSao = soSao;
    }

    @JsonProperty("NoiDung")
    public String getNoiDung() {
        return noiDung;
    }

    @JsonProperty("NoiDung")
    public void setNoiDung(String noiDung) {
        this.noiDung = noiDung;
    }

    @JsonProperty("NgayDanhGia")
    public java.time.LocalDateTime getNgayDanhGia() {
        return ngayDanhGia;
    }

    @JsonProperty("NgayDanhGia")
    public void setNgayDanhGia(java.time.LocalDateTime ngayDanhGia) {
        this.ngayDanhGia = ngayDanhGia;
    }
}
