package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class anhRepository {
    private final dulieuRepository database;
    public anhRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> findAvatar(java.util.Map<String,?> params) {
        return database.execute("""
SELECT AnhDaiDien FROM NGUOI_DUNG WHERE MaNguoiDung=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> setAvatar(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE NGUOI_DUNG SET AnhDaiDien=:path WHERE MaNguoiDung=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> clearAvatar(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE NGUOI_DUNG SET AnhDaiDien=NULL OUTPUT DELETED.AnhDaiDien WHERE MaNguoiDung=:id
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> setPetPhoto(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THU_CUNG SET AnhDaiDien=:path OUTPUT INSERTED.MaThuCung WHERE MaThuCung=:id AND MaChuNuoi=:owner
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> clearPetPhoto(java.util.Map<String,?> params) {
        return database.execute("""
UPDATE THU_CUNG SET AnhDaiDien=NULL WHERE MaThuCung=:id AND MaChuNuoi=:owner
""", params);
    }

    public java.util.List<java.util.Map<String,Object>> findPhotoAccess(java.util.Map<String,?> params) {
        return database.execute("""
SELECT 1 AS allowed FROM NGUOI_DUNG WHERE MaNguoiDung=:owner AND AnhDaiDien=:path
  UNION ALL SELECT 1 FROM THU_CUNG p WHERE p.AnhDaiDien=:path AND (p.MaChuNuoi=:owner OR (:staff=1 AND EXISTS(SELECT 1 FROM LICH_HEN l WHERE l.MaThuCung=p.MaThuCung AND l.MaKhachHang=p.MaChuNuoi)))
""", params);
    }
}

