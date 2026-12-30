package com.example.demo.controller;
import com.example.demo.service.LoiApi;
import java.util.Map;
import org.springframework.dao.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
@RestControllerAdvice
public class XuLyLoiApi {
    @ExceptionHandler(LoiApi.class)
    public ResponseEntity<?> api(LoiApi ex) { return ResponseEntity.status(ex.status).body(Map.of("error",ex.getMessage())); }
    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<?> duplicate(DuplicateKeyException ex) { return ResponseEntity.status(409).body(Map.of("error","Email hoặc tên đăng nhập đã tồn tại.")); }
    @ExceptionHandler({HttpMessageNotReadableException.class,MethodArgumentTypeMismatchException.class})
    public ResponseEntity<?> invalid(Exception ex) { return ResponseEntity.badRequest().body(Map.of("error","Dữ liệu không hợp lệ.")); }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> unexpected(Exception ex) {
        org.slf4j.LoggerFactory.getLogger(getClass()).error("Không thể xử lý yêu cầu",ex);
        return ResponseEntity.status(503).body(Map.of("error","Không thể xử lý yêu cầu. Kiểm tra SQL Server và cấu hình backend."));
    }
}
