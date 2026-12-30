package com.example.demo.service;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.Map;
import com.example.demo.dto.yeucauDto;
import com.example.demo.repository.*;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
@Service
public class nhaclichService {
    private final lichhenRepository orders;
    private final thanhtoanRepository payments;
    private final GiaoDich transactions;
    private final boolean enabled;
    private volatile boolean ready;
    public nhaclichService(lichhenRepository orders,thanhtoanRepository payments,GiaoDich transactions,@Value("${mia.workflows}") boolean enabled) { this.orders=orders;this.payments=payments;this.transactions=transactions;this.enabled=enabled; }
    @EventListener(ApplicationReadyEvent.class)
    public void initialize() {
        if(!enabled) return;
        payments.ensureTable(Map.of());payments.ensureColumns(Map.of());
        orders.ensureNotificationColumns(Map.of());orders.ensureNotificationIndex(Map.of());
        transactions.run(()->payments.insertMissingInvoices(Map.of()));ready=true;remind();
        org.slf4j.LoggerFactory.getLogger(getClass()).info("MiaPetSpa ready");
    }
    public void generateReminders(LocalDateTime now,Integer bookingId) { transactions.run(()->orders.insertReminders(params("now",Timestamp.valueOf(now),"bookingId",bookingId))); }
    public void remind() { if(enabled&&ready) generateReminders(LocalDateTime.now(yeucauDto.ZONE),null); }
    @Scheduled(initialDelay=60000,fixedDelay=60000)
    public void scheduledReminders() {
        try { remind(); } catch(RuntimeException ex) { org.slf4j.LoggerFactory.getLogger(getClass()).error("Không thể tạo nhắc lịch",ex); }
    }
}
