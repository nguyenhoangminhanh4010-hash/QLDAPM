package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.thanhtoanService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class thanhtoanController {
    private final thanhtoanService service;
    public thanhtoanController(thanhtoanService service) { this.service=service; }
    @GetMapping("/api/staff/payments") public Object list() { return service.list(); }
    @PostMapping("/api/staff/bookings/{id}/pay") public Object pay(@PathVariable String id,@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.pay(yeucauDto.id(id),body,actor); }
    @GetMapping("/api/admin/revenue") public Object revenue(@RequestParam Map<String,Object> filters) { return service.revenue(filters); }
}
