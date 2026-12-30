package com.example.demo.repository;

import org.springframework.stereotype.Repository;

@Repository
public class dulieumauRepository {
    private final dulieuRepository database;
    public dulieumauRepository(dulieuRepository database) { this.database=database; }
    public java.util.List<java.util.Map<String,Object>> insertMissingService(java.util.Map<String,?> params) {
        return database.execute("""
IF NOT EXISTS(SELECT 1 FROM DICH_VU WITH(UPDLOCK,HOLDLOCK) WHERE TenDichVu=:TenDichVu)
 INSERT INTO DICH_VU(TenDichVu,MoTa,Gia,ThoiLuongPhut,HinhAnh,TrangThai)
 OUTPUT INSERTED.MaDichVu
 VALUES(:TenDichVu,:MoTa,:Gia,:ThoiLuongPhut,:HinhAnh,:TrangThai)
""", params);
    }
}
