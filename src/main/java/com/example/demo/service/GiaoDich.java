package com.example.demo.service;
import java.util.function.Supplier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
@Service
public class GiaoDich {
    private final TransactionTemplate template;
    public GiaoDich(PlatformTransactionManager manager) {
        template=new TransactionTemplate(manager);template.setIsolationLevel(TransactionDefinition.ISOLATION_SERIALIZABLE);
    }
    public <T> T run(Supplier<T> action) { return template.execute(status->action.get()); }
}
