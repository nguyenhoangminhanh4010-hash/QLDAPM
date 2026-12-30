package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;

public class nguoithaotac {
    private int id;
    private String role;
    private Integer staffId;
    private Map<String,Object> profile;

    public nguoithaotac() {}

    public nguoithaotac(int id, String role, Integer staffId, Map<String,Object> profile) {
        this.id = id;
        this.role = role;
        this.staffId = staffId;
        this.profile = profile;
    }

    @JsonProperty("id")
    public int getId() {
        return id;
    }

    @JsonProperty("id")
    public void setId(int id) {
        this.id = id;
    }

    @JsonProperty("role")
    public String getRole() {
        return role;
    }

    @JsonProperty("role")
    public void setRole(String role) {
        this.role = role;
    }

    @JsonProperty("staffId")
    public Integer getStaffId() {
        return staffId;
    }

    @JsonProperty("staffId")
    public void setStaffId(Integer staffId) {
        this.staffId = staffId;
    }

    @JsonProperty("profile")
    public Map<String,Object> getProfile() {
        return profile;
    }

    @JsonProperty("profile")
    public void setProfile(Map<String,Object> profile) {
        this.profile = profile;
    }


    public static nguoithaotac from(Map<String,Object> row) {
        if(row==null) return null;
        return new nguoithaotac(((Number)row.get("MaNguoiDung")).intValue(),(String)row.get("VaiTro"),row.get("MaNhanVien") instanceof Number n?n.intValue():null,row);
    }
    public boolean admin() { return "admin".equals(role); }
}
