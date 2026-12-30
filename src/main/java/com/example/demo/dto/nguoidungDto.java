package com.example.demo.dto;
import java.util.*;
public final class nguoidungDto {
    private nguoidungDto() {}
    public static Map<String,Object> from(Map<String,Object> user) {
        if(user==null) return null;
        Map<String,Object> result=new LinkedHashMap<>();
        for(String key:List.of("MaNguoiDung","TenDangNhap","HoTen","Email","SoDienThoai","DiaChi","VaiTro","AnhDaiDien","TrangThai","NgayTao","MaNhanVien"))
            if(user.containsKey(key)) result.put(key,user.get(key));
        return result;
    }
}
