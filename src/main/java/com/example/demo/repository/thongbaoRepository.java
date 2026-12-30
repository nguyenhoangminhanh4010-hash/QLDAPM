package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class thongbaoRepository {
    private final dulieuRepository database;
    public thongbaoRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> findRecent(java.util.Map<String,?> params) {
        return database.execute("""
SELECT TOP(100) MaThongBao,TieuDe,NoiDung,DaDoc,NgayTao,MaLichHen,Loai FROM THONG_BAO WHERE MaNguoiDung=:id ORDER BY MaThongBao DESC
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> countUnread(java.util.Map<String,?> params) {
        return database.execute("""
SELECT COUNT(*) AS total FROM THONG_BAO WHERE MaNguoiDung=:id AND DaDoc=0
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> markAllRead(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THONG_BAO SET DaDoc=1 WHERE MaNguoiDung=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> markRead(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THONG_BAO SET DaDoc=1 OUTPUT INSERTED.MaThongBao WHERE MaThongBao=:id AND MaNguoiDung=:owner
""", params);
    }
}

