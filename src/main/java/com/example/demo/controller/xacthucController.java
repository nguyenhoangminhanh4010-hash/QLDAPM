package com.example.demo.controller;
import com.example.demo.dto.nguoidungDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.xacthucService;
import java.util.Map;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
@RestController
public class xacthucController {
    private final xacthucService auth;
    private final boolean secure;
    public xacthucController(xacthucService auth,@Value("${mia.secure-cookie}") boolean secure) { this.auth=auth;this.secure=secure; }
    private Object session(Map<String,Object> user,HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE,ResponseCookie.from("mia_token",auth.token(user)).httpOnly(true).secure(secure).sameSite("Strict").path("/").maxAge(28800).build().toString());return nguoidungDto.from(user);
    }
    @PostMapping("/api/auth/register") public Object register(@RequestBody Map<String,Object> body,HttpServletResponse response) { return session(auth.register(body),response); }
    @PostMapping("/api/auth/login") public Object login(@RequestBody Map<String,Object> body,HttpServletResponse response) { return session(auth.login(body),response); }
    @PostMapping("/api/auth/logout") public Object logout(HttpServletResponse response) { response.addHeader(HttpHeaders.SET_COOKIE,ResponseCookie.from("mia_token","").httpOnly(true).secure(secure).sameSite("Strict").path("/").maxAge(0).build().toString());return Map.of("ok",true); }
    @GetMapping("/api/auth/me") public ResponseEntity<?> me(@RequestAttribute(value="actor",required=false) nguoithaotac actor) { return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(actor==null?"null":nguoidungDto.from(actor.getProfile())); }
    @PatchMapping("/api/profile") public Object profile(@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return auth.profile(body,actor); }
}
