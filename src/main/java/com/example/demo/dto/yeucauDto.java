package com.example.demo.dto;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;
import com.example.demo.service.LoiApi;

/** Chỉ nhận các trường trong danh sách cho phép, tương đương DTO Zod cũ. */
public final class yeucauDto {
    public static final ZoneId ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
    private final Map<String,Object> input;
    private final Map<String,Object> values=new LinkedHashMap<>();
    public yeucauDto(Map<String,Object> input) { this.input=input==null?Map.of():input; }
    public static LoiApi invalid(String field) { return new LoiApi(400,"Dữ liệu không hợp lệ: "+field); }
    public yeucauDto text(String key,int min,int max,String fallback,boolean trim) {
        Object raw=input.getOrDefault(key,fallback);
        if(!(raw instanceof String text)) throw invalid(key);
        if(trim) text=text.trim();
        if(text.length()<min||text.length()>max) throw invalid(key);
        values.put(key,text);return this;
    }
    public yeucauDto text(String key,int min,int max) { return text(key,min,max,null,true); }
    public yeucauDto optional(String key,int max) { return text(key,0,max,"",false); }
    public yeucauDto phone() { text("SoDienThoai",1,15,null,false);if(!values.get("SoDienThoai").toString().matches("^(0|\\+84)[0-9]{8,10}$")) throw invalid("Số điện thoại");return this; }
    public yeucauDto email() {
        text("Email",3,150,null,false);String email=values.get("Email").toString();
        if(!email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw invalid("Email");
        values.put("Email",email.toLowerCase(Locale.ROOT));return this;
    }
    public yeucauDto number(String key,double min,double max,boolean integer,boolean nullable,boolean coerce) {
        Object raw=input.get(key);
        if(raw==null&&nullable) { values.put(key,null);return this; }
        if(!(raw instanceof Number)&&!(coerce&&raw instanceof String)) throw invalid(key);
        try {
            BigDecimal number=new BigDecimal(raw.toString());
            if(number.doubleValue()<min||number.doubleValue()>max||(integer&&number.stripTrailingZeros().scale()>0)) throw invalid(key);
            values.put(key,integer?number.intValueExact():number);return this;
        } catch(NumberFormatException|ArithmeticException ex) { throw invalid(key); }
    }
    public yeucauDto bool(String key) {
        Object raw=input.getOrDefault(key,true);if(!(raw instanceof Boolean)) throw invalid(key);values.put(key,raw);return this;
    }
    public yeucauDto choice(String key,List<String> allowed,boolean nullable) {
        Object raw=input.get(key);
        if(raw==null&&nullable) { values.put(key,null);return this; }
        if(!(raw instanceof String text)||!allowed.contains(text)) throw invalid(key);values.put(key,raw);return this;
    }
    public yeucauDto date(String key,boolean nullable,boolean past) {
        Object raw=input.get(key);if(raw==null&&nullable) { values.put(key,null);return this; }
        try {
            if(!(raw instanceof String text)||!text.matches("\\d{4}-\\d{2}-\\d{2}")) throw invalid(key);
            LocalDate date=LocalDate.parse((String)raw);
            if(past&&date.isAfter(LocalDate.now(ZONE))) throw invalid(key);
            values.put(key,java.sql.Date.valueOf(date));return this;
        } catch(DateTimeParseException ex) { throw invalid(key); }
    }
    public Map<String,Object> values() { return values; }
    public static int id(Object raw) {
        try { int id=new BigDecimal(String.valueOf(raw)).intValueExact();if(id>0) return id; } catch(RuntimeException ignored) {}
        throw invalid("Mã định danh");
    }
    public static Map<String,Object> profile(Map<String,Object> input) { return new yeucauDto(input).text("HoTen",2,100).email().phone().text("DiaChi",0,255,"",true).values(); }
    public static Map<String,Object> register(Map<String,Object> input) {
        yeucauDto data=new yeucauDto(input).text("TenDangNhap",3,50,null,false).text("HoTen",2,100).email().phone().optional("DiaChi",255).text("password",8,72,null,false);
        if(!data.values.get("TenDangNhap").toString().matches("[a-zA-Z0-9_]{3,50}")) throw invalid("Tên đăng nhập");return data.values;
    }
    public static Map<String,Object> product(Map<String,Object> input) {
        Map<String,Object> values=new yeucauDto(input).text("TenDichVu",2,150).optional("MoTa",5000).number("Gia",0,1e9,false,false,true).number("ThoiLuongPhut",1,1440,true,false,true).optional("HinhAnh",255).bool("TrangThai").values;
        if(!values.get("HinhAnh").toString().isEmpty()&&!values.get("HinhAnh").toString().startsWith("https://")) throw invalid("Ảnh phải là đường dẫn https");return values;
    }
    public static Map<String,Object> pet(Map<String,Object> input) {
        return new yeucauDto(input).text("TenThuCung",1,100).choice("LoaiThuCung",List.of("Chó","Mèo","Khác"),false).optional("Giong",100).choice("GioiTinh",List.of("Đực","Cái"),true).date("NgaySinh",true,true).number("CanNang",0.000001,9999.99,false,true,false).optional("MauSac",50).optional("GhiChu",5000).values;
    }
    public static Map<String,Object> staff(Map<String,Object> input,boolean create) {
        yeucauDto data=new yeucauDto(input).text("HoTen",2,100).email().phone().optional("DiaChi",255).text("ChucVu",2,100).date("NgayVaoLam",false,false).number("Luong",0,1e10,false,false,true).optional("GhiChu",5000).bool("TrangThai");
        if(create) {
            data.text("TenDangNhap",3,50,null,false);
            if(!data.values.get("TenDangNhap").toString().matches("[a-zA-Z0-9_]{3,50}")) throw invalid("Tên đăng nhập");
        }
        if(create||input.containsKey("password")) data.text("password",8,72,null,false);
        return data.values;
    }
    public static Map<String,Object> booking(Map<String,Object> input) {
        yeucauDto data=new yeucauDto(input).text("HoTenKhach",2,100).phone().email().text("DiaChi",3,255).text("TenThuCung",1,100).optional("GhiChu",2000);
        if(input.get("MaThuCung")!=null&&!(input.get("MaThuCung") instanceof Number)) throw invalid("MaThuCung");
        data.values.put("MaThuCung",input.get("MaThuCung")==null?null:id(input.get("MaThuCung")));
        if(!(input.get("services") instanceof List<?> ids)||ids.isEmpty()||ids.size()>20) throw invalid("Dịch vụ");
        List<Integer> services=new ArrayList<>();
        for(Object id:ids) { if(!(id instanceof Number)) throw invalid("Dịch vụ");services.add(id(id)); }
        if(new HashSet<>(services).size()!=services.size()) throw invalid("Dịch vụ bị trùng");
        data.values.put("services",services);
        try {
            String date=Objects.toString(input.get("NgayHen"),"");Instant instant;
            try { instant=OffsetDateTime.parse(date).toInstant(); } catch(DateTimeParseException ignored) { instant=LocalDateTime.parse(date).atZone(ZONE).toInstant(); }
            if(!instant.isAfter(Instant.now())) throw invalid("Vui lòng chọn thời gian trong tương lai");
            data.values.put("date",Timestamp.valueOf(LocalDateTime.ofInstant(instant,ZONE)));
        } catch(DateTimeParseException ex) { throw invalid("Ngày hẹn"); }
        return data.values;
    }
    public static String status(Map<String,Object> input) { return new yeucauDto(input).choice("TrangThai",List.of("da_xac_nhan","dang_thuc_hien","hoan_thanh","da_huy"),false).values.get("TrangThai").toString(); }
    public static Map<String,Object> review(Map<String,Object> input) { return new yeucauDto(input).number("MaLichHen",1,Integer.MAX_VALUE,true,false,false).number("SoSao",1,5,true,false,false).text("NoiDung",5,2000).values; }
    public static Map<String,Object> revenue(Map<String,Object> input) {
        LocalDate today=LocalDate.now(ZONE);
        Map<String,Object> source=new HashMap<>(input);source.putIfAbsent("from",today.withDayOfMonth(1).toString());source.putIfAbsent("to",today.toString());
        new yeucauDto(source).date("from",false,false).date("to",false,false);
        LocalDate from=LocalDate.parse(source.get("from").toString()),to=LocalDate.parse(source.get("to").toString());
        if(from.isAfter(to)||java.time.temporal.ChronoUnit.DAYS.between(from,to)>366) throw invalid("Khoảng ngày không quá 366 ngày");
        return source;
    }
}
