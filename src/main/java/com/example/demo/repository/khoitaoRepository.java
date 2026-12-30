package com.example.demo.repository;
import java.sql.*;
import java.util.*;
import org.springframework.boot.autoconfigure.jdbc.DataSourceProperties;
import org.springframework.stereotype.Repository;
@Repository
public class khoitaoRepository {
    private final dulieuRepository db;
    private final DataSourceProperties config;
    public khoitaoRepository(dulieuRepository db,DataSourceProperties config) { this.db=db;this.config=config; }
    public void createDatabase() throws SQLException {
        String url=config.getUrl();java.util.regex.Matcher match=java.util.regex.Pattern.compile("databaseName=([^;]+)",java.util.regex.Pattern.CASE_INSENSITIVE).matcher(url);
        if(!match.find()||!match.group(1).matches("[A-Za-z0-9_]+")) throw new IllegalArgumentException("Tên database không hợp lệ");
        String name=match.group(1),master=url.substring(0,match.start(1))+"master"+url.substring(match.end(1));
        try(Connection connection=DriverManager.getConnection(master,config.getUsername(),config.getPassword());Statement statement=connection.createStatement()) {
            statement.execute("IF DB_ID(N'"+name+"') IS NULL CREATE DATABASE ["+name+"]");
        }
    }
    public void createTables(String schema) {
        String source=schema.substring(schema.indexOf("CREATE TABLE dbo.NGUOI_DUNG"),schema.indexOf("-- DU LIEU MAU:"));
        for(String batch:source.split("(?im)^GO\\s*$")) {
            java.util.regex.Matcher table=java.util.regex.Pattern.compile("CREATE TABLE dbo\\.(\\w+)").matcher(batch);
            if(table.find()) {
                if(dulieuRepository.first(db.execute("SELECT OBJECT_ID(:name) AS id",dulieuRepository.params("name","dbo."+table.group(1)))).get("id")==null) db.execute(batch,Map.of());
            } else if(batch.contains("CREATE INDEX")) for(String statement:batch.split(";")) {
                java.util.regex.Matcher index=java.util.regex.Pattern.compile("CREATE INDEX (\\w+)").matcher(statement);
                if(index.find()&&db.execute("SELECT name FROM sys.indexes WHERE name=:name",dulieuRepository.params("name",index.group(1))).isEmpty()) db.execute(statement,Map.of());
            }
        }
    }
    public void admin(Map<String,Object> values) { db.execute("IF NOT EXISTS(SELECT 1 FROM NGUOI_DUNG WHERE Email=:email) INSERT INTO NGUOI_DUNG(HoTen,Email,TenDangNhap,MatKhauHash,VaiTro) VALUES(N'Quản trị viên',:email,:username,:hash,'admin')",values); }
}
