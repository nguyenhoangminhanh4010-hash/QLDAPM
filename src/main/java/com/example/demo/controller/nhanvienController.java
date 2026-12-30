package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.nhanvienService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class nhanvienController {
    private final nhanvienService service;
    public nhanvienController(nhanvienService service) { this.service=service; }
    @GetMapping("/api/staff/me") public Object profile(@RequestAttribute nguoithaotac actor) { return service.profile(actor); }
    @GetMapping("/api/admin/staff") public Object list() { return service.list(); }
    @PostMapping("/api/admin/staff") @ResponseStatus(HttpStatus.CREATED) public Object create(@RequestBody Map<String,Object> body) { return service.create(body); }
    @PutMapping("/api/admin/staff/{id}") public Object update(@PathVariable String id,@RequestBody Map<String,Object> body) { return service.update(yeucauDto.id(id),body); }
    @DeleteMapping("/api/admin/staff/{id}") public Object disable(@PathVariable String id) { return service.disable(yeucauDto.id(id)); }
}
