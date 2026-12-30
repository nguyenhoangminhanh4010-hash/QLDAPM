package com.example.demo.service;
public class LoiApi extends RuntimeException {
    public final int status;
    public LoiApi(int status,String message) { super(message);this.status=status; }
}
