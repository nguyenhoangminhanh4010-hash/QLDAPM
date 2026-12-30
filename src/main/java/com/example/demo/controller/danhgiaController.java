package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.danhgiaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class danhgiaController {
    private final danhgiaService service;
    public danhgiaController(danhgiaService service) { this.service=service; }
    @GetMapping("/api/reviews") public Object reviews() { return service.reviews(); }
    @GetMapping("/api/admin/reviews") public Object admin(@RequestParam Map<String,Object> filters) { return service.admin(filters); }
    @GetMapping("/api/reviews/eligible") public Object eligible(@RequestAttribute nguoithaotac actor) { return service.eligible(actor); }
    @PostMapping("/api/reviews") @ResponseStatus(HttpStatus.CREATED) public Object create(@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.create(body,actor); }
}
