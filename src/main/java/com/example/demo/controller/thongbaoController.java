package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.thongbaoService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class thongbaoController {
    private final thongbaoService service;
    public thongbaoController(thongbaoService service) { this.service=service; }
    @GetMapping("/api/notifications") public Object list(@RequestAttribute nguoithaotac actor) { return service.list(actor); }
    @PatchMapping("/api/notifications/read") public Object readAll(@RequestAttribute nguoithaotac actor) { return service.readAll(actor); }
    @PatchMapping("/api/notifications/{id}/read") public Object read(@PathVariable String id,@RequestAttribute nguoithaotac actor) { return service.read(yeucauDto.id(id),actor); }
}
