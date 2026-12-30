package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

/** Dữ liệu bảng THONG_BAO; tên trường giữ tương thích API và database hiện có. */
public class thongbao {
    private Integer maThongBao;
    private Integer maNguoiDung;
    private String tieuDe;
    private String noiDung;
    private Boolean daDoc;
    private java.time.LocalDateTime ngayTao;
    private String suKienKey;
    private Integer maLichHen;
    private String loai;

    public thongbao() {}

    public thongbao(Integer maThongBao, Integer maNguoiDung, String tieuDe, String noiDung, Boolean daDoc, java.time.LocalDateTime ngayTao, String suKienKey, Integer maLichHen, String loai) {
        this.maThongBao = maThongBao;
        this.maNguoiDung = maNguoiDung;
        this.tieuDe = tieuDe;
        this.noiDung = noiDung;
        this.daDoc = daDoc;
        this.ngayTao = ngayTao;
        this.suKienKey = suKienKey;
        this.maLichHen = maLichHen;
        this.loai = loai;
    }

    @JsonProperty("MaThongBao")
    public Integer getMaThongBao() {
        return maThongBao;
    }

    @JsonProperty("MaThongBao")
    public void setMaThongBao(Integer maThongBao) {
        this.maThongBao = maThongBao;
    }

    @JsonProperty("MaNguoiDung")
    public Integer getMaNguoiDung() {
        return maNguoiDung;
    }

    @JsonProperty("MaNguoiDung")
    public void setMaNguoiDung(Integer maNguoiDung) {
        this.maNguoiDung = maNguoiDung;
    }

    @JsonProperty("TieuDe")
    public String getTieuDe() {
        return tieuDe;
    }

    @JsonProperty("TieuDe")
    public void setTieuDe(String tieuDe) {
        this.tieuDe = tieuDe;
    }

    @JsonProperty("NoiDung")
    public String getNoiDung() {
        return noiDung;
    }

    @JsonProperty("NoiDung")
    public void setNoiDung(String noiDung) {
        this.noiDung = noiDung;
    }

    @JsonProperty("DaDoc")
    public Boolean getDaDoc() {
        return daDoc;
    }

    @JsonProperty("DaDoc")
    public void setDaDoc(Boolean daDoc) {
        this.daDoc = daDoc;
    }

    @JsonProperty("NgayTao")
    public java.time.LocalDateTime getNgayTao() {
        return ngayTao;
    }

    @JsonProperty("NgayTao")
    public void setNgayTao(java.time.LocalDateTime ngayTao) {
        this.ngayTao = ngayTao;
    }

    @JsonProperty("SuKienKey")
    public String getSuKienKey() {
        return suKienKey;
    }

    @JsonProperty("SuKienKey")
    public void setSuKienKey(String suKienKey) {
        this.suKienKey = suKienKey;
    }

    @JsonProperty("MaLichHen")
    public Integer getMaLichHen() {
        return maLichHen;
    }

    @JsonProperty("MaLichHen")
    public void setMaLichHen(Integer maLichHen) {
        this.maLichHen = maLichHen;
    }

    @JsonProperty("Loai")
    public String getLoai() {
        return loai;
    }

    @JsonProperty("Loai")
    public void setLoai(String loai) {
        this.loai = loai;
    }
}
