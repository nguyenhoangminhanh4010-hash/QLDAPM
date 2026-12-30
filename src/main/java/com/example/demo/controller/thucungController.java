package com.example.demo.controller;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.service.thucungService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
public class thucungController {
    private final thucungService service;
    public thucungController(thucungService service) { this.service=service; }
    @GetMapping("/api/pets") public Object list(@RequestAttribute nguoithaotac actor) { return service.list(actor); }
    @GetMapping("/api/staff/pets") public Object staff() { return service.staff(); }
    @PostMapping("/api/pets") @ResponseStatus(HttpStatus.CREATED) public Object create(@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.create(body,actor); }
    @PutMapping("/api/pets/{id}") public Object update(@PathVariable String id,@RequestBody Map<String,Object> body,@RequestAttribute nguoithaotac actor) { return service.update(yeucauDto.id(id),body,actor); }
    @DeleteMapping("/api/pets/{id}") public Object delete(@PathVariable String id,@RequestAttribute nguoithaotac actor) { return service.delete(yeucauDto.id(id),actor); }
}
