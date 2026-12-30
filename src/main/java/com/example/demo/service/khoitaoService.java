package com.example.demo.service;
import java.nio.charset.StandardCharsets;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
@Service
public class khoitaoService implements ApplicationRunner {
    private final khoitaoRepository repository;
    private final dulieumauRepository seed;
    private final GiaoDich transactions;
    private final xacthucService auth;
    private final Environment env;
    private final nhaclichService workflows;
    private final ConfigurableApplicationContext context;
    public khoitaoService(khoitaoRepository repository,dulieumauRepository seed,GiaoDich transactions,xacthucService auth,Environment env,nhaclichService workflows,ConfigurableApplicationContext context) { this.repository=repository;this.seed=seed;this.transactions=transactions;this.auth=auth;this.env=env;this.workflows=workflows;this.context=context; }
    @Override public void run(ApplicationArguments args) throws Exception {
        if(env.getProperty("mia.initialize",Boolean.class,false)) {
            repository.createDatabase();
            try(var input=new ClassPathResource("database/cau-truc.sql").getInputStream()) { repository.createTables(new String(input.readAllBytes(),StandardCharsets.UTF_8)); }
            repository.admin(dulieuRepository.params("username",env.getProperty("ADMIN_USERNAME","admin"),"email",env.getProperty("ADMIN_EMAIL","admin@miapetshop.com"),"hash",auth.hash(env.getProperty("ADMIN_PASSWORD","MiaAdmin@2026"))));
        }
        if(env.getProperty("mia.seed",Boolean.class,false)) {
            List<Map<String,Object>> catalog;
            try(var input=new ClassPathResource("database/dich-vu.json").getInputStream()) { catalog=new ObjectMapper().readValue(input,new TypeReference<>(){}); }
            transactions.run(()->{for(Map<String,Object> service:catalog) seed.insertMissingService(yeucauDto.product(service));return null;});
        }
        if(env.getProperty("mia.exit-after-init",Boolean.class,false)) { workflows.initialize();System.exit(SpringApplication.exit(context)); }
    }
}
