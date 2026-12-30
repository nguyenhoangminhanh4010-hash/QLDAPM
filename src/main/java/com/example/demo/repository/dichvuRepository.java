package com.example.demo.repository;
import java.util.*;
import org.springframework.stereotype.Repository;
import static com.example.demo.repository.dulieuRepository.*;
@Repository
public class dichvuRepository {
    private final dulieuRepository db;
    public dichvuRepository(dulieuRepository db) { this.db=db; }
    public List<Map<String,Object>> findAll(boolean active) { return db.execute("SELECT * FROM DICH_VU"+(active?" WHERE TrangThai=1":" ORDER BY MaDichVu DESC"),Map.of()); }
    public Map<String,Object> create(Map<String,Object> values) { return first(db.execute("INSERT INTO DICH_VU(TenDichVu,MoTa,Gia,ThoiLuongPhut,HinhAnh,TrangThai) OUTPUT INSERTED.* VALUES(:TenDichVu,:MoTa,:Gia,:ThoiLuongPhut,:HinhAnh,:TrangThai)",values)); }
    public void update(Map<String,Object> values) { db.execute("UPDATE DICH_VU SET TenDichVu=:TenDichVu,MoTa=:MoTa,Gia=:Gia,ThoiLuongPhut=:ThoiLuongPhut,HinhAnh=:HinhAnh,TrangThai=:TrangThai WHERE MaDichVu=:id",values); }
    public void delete(int id) { db.execute("DELETE FROM DICH_VU WHERE MaDichVu=:id",params("id",id)); }
    public void hide(int id) { db.execute("UPDATE DICH_VU SET TrangThai=0 WHERE MaDichVu=:id",params("id",id)); }
}
