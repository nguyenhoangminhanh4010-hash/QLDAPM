package com.example.demo.controller;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.*;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
@RestController
public class anhController {
    private final anhService service;
    public anhController(anhService service) { this.service=service; }
    private byte[] bytes(HttpServletRequest request) throws IOException {
        byte[] bytes=request.getInputStream().readNBytes(5*1024*1024+1);
        if(bytes.length>5*1024*1024) throw new LoiApi(413,"Ảnh quá lớn. Vui lòng chọn ảnh không quá 5 MB.");return bytes;
    }
    @PutMapping(value="/api/profile/avatar",consumes="application/octet-stream") public Object avatar(HttpServletRequest request,@RequestAttribute nguoithaotac actor) throws IOException { return service.avatar(actor,bytes(request),false); }
    @DeleteMapping("/api/profile/avatar") public Object removeAvatar(@RequestAttribute nguoithaotac actor) { return service.avatar(actor,null,true); }
    @PutMapping(value="/api/pets/{id}/photo",consumes="application/octet-stream") public Object pet(@PathVariable String id,HttpServletRequest request,@RequestAttribute nguoithaotac actor) throws IOException { return service.pet(yeucauDto.id(id),actor,bytes(request),false); }
    @DeleteMapping("/api/pets/{id}/photo") public Object removePet(@PathVariable String id,@RequestAttribute nguoithaotac actor) { return service.pet(yeucauDto.id(id),actor,null,true); }
    @GetMapping("/media/{file}") public ResponseEntity<?> media(@PathVariable String file,@RequestAttribute nguoithaotac actor) { return ResponseEntity.ok().header("Cache-Control","private, no-store").contentType(MediaType.valueOf("image/webp")).body(new FileSystemResource(service.find(file,actor))); }
}
