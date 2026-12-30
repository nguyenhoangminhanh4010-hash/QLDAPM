package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.lichhenService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class lichhenController {
    private final lichhenService service;
    public lichhenController(lichhenService service) { this.service=service; }
    @PostMapping("/api/bookings") @ResponseStatus(HttpStatus.CREATED)
    public Object create(@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.create(body,actor); }
    @GetMapping("/api/bookings/mine") public Object mine(@RequestAttribute(value="actor",required=false) nguoithaotac actor) { return service.mine(actor); }
    @GetMapping("/api/admin/bookings") public Object all() { return service.all(); }
    @GetMapping("/api/staff/bookings") public Object staff() { return service.staff(); }
    @PatchMapping({"/api/admin/bookings/{id}","/api/staff/bookings/{id}"})
    public Object change(@PathVariable String id,@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.change(yeucauDto.id(id),body,actor); }
}
