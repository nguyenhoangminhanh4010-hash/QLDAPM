package com.example.demo.controller;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.*;
import jakarta.servlet.http.*;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class CauHinhWeb implements WebMvcConfigurer {
    private final xacthucService auth;
    private final Path frontend;
    private final Map<String,CuaSoGioiHan> limits=new ConcurrentHashMap<>();
    private record CuaSoGioiHan(long start,int count) {}
    public CauHinhWeb(xacthucService auth,@Value("${mia.frontend}") String frontend) { this.auth=auth;this.frontend=Path.of(frontend).toAbsolutePath().normalize(); }
    private void limit(String key,long interval,int max) {
        long now=System.currentTimeMillis();
        if(limits.size()>10000) limits.entrySet().removeIf(e->now-e.getValue().start()>900000);
        CuaSoGioiHan window=limits.compute(key,(k,v)->v==null||now-v.start()>=interval?new CuaSoGioiHan(now,1):new CuaSoGioiHan(v.start(),v.count()+1));
        if(window.count()>max) throw new LoiApi(429,"Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau.");
    }
    @Override public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override public boolean preHandle(HttpServletRequest req,HttpServletResponse res,Object handler) {
                String path=req.getRequestURI();
                res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("X-Frame-Options","SAMEORIGIN");res.setHeader("Referrer-Policy","no-referrer");
                res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data: blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");
                if(path.startsWith("/api/")||path.startsWith("/media/")||path.startsWith("/admin")||path.startsWith("/khach-hang")) {
                    String token=null;
                    if(req.getCookies()!=null) for(Cookie cookie:req.getCookies()) if("mia_token".equals(cookie.getName())) token=cookie.getValue();
                    nguoithaotac actor=auth.identify(token);req.setAttribute("actor",actor);res.setHeader("Cache-Control","no-store");
                    if(path.startsWith("/api/")) limit("api:"+req.getRemoteAddr(),60000,180);
                    if("POST".equals(req.getMethod())&&(path.equals("/api/auth/login")||path.equals("/api/auth/register"))) limit("auth:"+req.getRemoteAddr(),900000,25);
                    if("PUT".equals(req.getMethod())&&(path.endsWith("/avatar")||path.endsWith("/photo"))) limit("photo:"+req.getRemoteAddr(),900000,30);
                    if(path.startsWith("/api/admin/")&&(actor==null||!actor.admin())) throw new LoiApi(403,"Bạn cần quyền quản trị.");
                    if(path.startsWith("/api/staff/")) {
                        if(actor==null||!(actor.admin()||"nhan_vien".equals(actor.getRole()))) throw new LoiApi(403,"Bạn cần quyền nhân viên.");
                        if(!actor.admin()&&actor.getStaffId()==null) throw new LoiApi(403,"Tài khoản chưa có hồ sơ nhân viên.");
                    }
                    boolean signed=(path.equals("/api/bookings")&&"POST".equals(req.getMethod()))||path.startsWith("/media/")||path.equals("/api/profile")||path.startsWith("/api/profile/")||path.equals("/api/pets")||path.startsWith("/api/pets/")||path.startsWith("/api/notifications")||path.equals("/api/reviews/eligible")||path.equals("/api/reviews")&&"POST".equals(req.getMethod());
                    if(signed&&actor==null) throw new LoiApi(401,"Vui lòng đăng nhập.");
                }
                return true;
            }
        });
    }
    @Override public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/assets/**").addResourceLocations(frontend.resolve("assets").toUri().toString()+"/","classpath:/static/assets/");
        registry.addResourceHandler("/src/assets/**").addResourceLocations(frontend.resolve("src/assets").toUri().toString()+"/","classpath:/static/src/assets/");
        registry.addResourceHandler("/tuong-tac.js").addResourceLocations(frontend.toUri().toString()+"/","classpath:/static/");
    }
}
