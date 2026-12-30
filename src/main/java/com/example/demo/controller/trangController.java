package com.example.demo.controller;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.trangService;
import java.io.IOException;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
@RestController
public class trangController {
    private final trangService service;
    public trangController(trangService service) { this.service=service; }
    @GetMapping(value={"/","/nhan-vien","/nhan-vien/"},produces=MediaType.TEXT_HTML_VALUE)
    public String publicPage(jakarta.servlet.http.HttpServletRequest request) throws IOException { return service.html(request.getRequestURI().startsWith("/nhan-vien")?"/nhan-vien":"/"); }
    @GetMapping(value={"/admin","/admin/","/khach-hang","/khach-hang/"})
    public ResponseEntity<?> account(jakarta.servlet.http.HttpServletRequest request,@RequestAttribute(value="actor",required=false) nguoithaotac actor) throws IOException {
        String destination=service.destination(actor),route=request.getRequestURI().replaceAll("/$","");
        if(actor==null||!route.equals(destination)) return ResponseEntity.status(302).header("Location",destination).build();
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).body(service.html(route));
    }
    @RequestMapping("/api/{*path}") public ResponseEntity<?> missing() { return ResponseEntity.status(404).body(Map.of("error","API not found")); }
}
