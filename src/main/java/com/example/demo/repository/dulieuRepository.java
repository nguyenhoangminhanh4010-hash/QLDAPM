package com.example.demo.repository;

import java.sql.*;
import java.time.ZoneId;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.jdbc.core.PreparedStatementCallback;
import org.springframework.stereotype.Repository;

/** JDBC giữ nguyên SQL Server, OUTPUT và khóa giao dịch của hệ thống cũ. */
@Repository
public class dulieuRepository {
    private final NamedParameterJdbcTemplate jdbc;
    public dulieuRepository(JdbcTemplate jdbc) { this.jdbc=new NamedParameterJdbcTemplate(jdbc); }

    public List<Map<String,Object>> execute(String sql, Map<String,?> params) {
        MapSqlParameterSource source=new MapSqlParameterSource();
        params.forEach((key,value)->source.addValue(key,value));
        return jdbc.execute(sql,source,(PreparedStatementCallback<List<Map<String,Object>>>) statement->{
            List<Map<String,Object>> rows=new ArrayList<>();
            boolean result=statement.execute();
            while (true) {
                if(result) try(ResultSet rs=statement.getResultSet()) {
                    ResultSetMetaData meta=rs.getMetaData();
                    while(rs.next()) {
                        Map<String,Object> row=new LinkedHashMap<>();
                        for(int i=1;i<=meta.getColumnCount();i++) {
                            Object value=rs.getObject(i);
                            if(value instanceof Timestamp time) value=time.toLocalDateTime().atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant().toString();
                            else if(value instanceof java.sql.Date date) value=date.toLocalDate().toString();
                            row.put(meta.getColumnLabel(i),value);
                        }
                        rows.add(row);
                    }
                }
                else if(statement.getUpdateCount()==-1) break;
                result=statement.getMoreResults();
            }
            return rows;
        });
    }
    public static Map<String,Object> params(Object... pairs) {
        Map<String,Object> result=new LinkedHashMap<>();
        for(int i=0;i<pairs.length;i+=2) result.put((String)pairs[i],pairs[i+1]);
        return result;
    }
    public static Map<String,Object> first(List<Map<String,Object>> rows) { return rows.isEmpty()?null:rows.get(0); }
}
