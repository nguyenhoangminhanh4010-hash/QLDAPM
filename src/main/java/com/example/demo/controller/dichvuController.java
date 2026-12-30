package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.dichvuService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class dichvuController {
    private final dichvuService service;
    public dichvuController(dichvuService service) { this.service=service; }
    @GetMapping("/api/catalog") public Object catalog() { return service.catalog(); }
    @GetMapping("/api/admin/services") public Object list() { return service.list(); }
    @PostMapping("/api/admin/services") @ResponseStatus(HttpStatus.CREATED) public Object create(@RequestBody Map<String,Object> body) { return service.create(body); }
    @PutMapping("/api/admin/services/{id}") public Object update(@PathVariable String id,@RequestBody Map<String,Object> body) { return service.update(yeucauDto.id(id),body); }
    @DeleteMapping("/api/admin/services/{id}") public Object delete(@PathVariable String id) { return service.delete(yeucauDto.id(id)); }
}
