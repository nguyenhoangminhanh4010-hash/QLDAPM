package com.example.demo.service;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.repository.dichvuRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
@Service
public class dichvuService {
    private final dichvuRepository repository;
    public dichvuService(dichvuRepository repository) { this.repository=repository; }
    public Object catalog() { return Map.of("services",repository.findAll(true)); }
    public Object list() { return repository.findAll(false); }
    public Object create(Map<String,Object> input) { return repository.create(yeucauDto.product(input)); }
    public Object update(int id,Map<String,Object> input) { Map<String,Object> values=yeucauDto.product(input);values.put("id",id);repository.update(values);return Map.of("ok",true); }
    public Object delete(int id) {
        try { repository.delete(id);return Map.of("ok",true); }
        catch(DataIntegrityViolationException ex) { repository.hide(id);return Map.of("ok",true,"message","Đã ẩn dịch vụ vì có lịch hẹn liên quan."); }
    }
}
