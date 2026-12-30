package com.example.demo.service;
import java.nio.file.*;
import java.util.*;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.repository.anhRepository;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.stereotype.Service;
@Service
public class anhService {
    private final anhRepository repository;
    private final luuanhService storage;
    private final thucungService pets;
    public anhService(anhRepository repository,luuanhService storage,thucungService pets) { this.repository=repository;this.storage=storage;this.pets=pets; }
    public Object avatar(nguoithaotac actor,byte[] bytes,boolean remove) {
        Map<String,Object> old=first(repository.findAvatar(params("id",actor.getId())));
        String path=remove?null:storage.save(bytes);
        try { if(remove) repository.clearAvatar(params("id",actor.getId()));else repository.setAvatar(params("id",actor.getId(),"path",path)); }
        catch(RuntimeException ex) { storage.remove(path);throw ex; }
        if(old!=null) storage.remove(old.get("AnhDaiDien"));return params("AnhDaiDien",path);
    }
    public Object pet(int id,nguoithaotac actor,byte[] bytes,boolean remove) {
        Map<String,Object> old=pets.owned(id,actor);String path=remove?null:storage.save(bytes);
        try {
            if(remove) repository.clearPetPhoto(params("id",id,"owner",actor.getId()));
            else if(repository.setPetPhoto(params("id",id,"owner",actor.getId(),"path",path)).isEmpty()) throw new LoiApi(404,"Hồ sơ thú cưng không còn tồn tại.");
        } catch(RuntimeException ex) { storage.remove(path);throw ex; }
        storage.remove(old.get("AnhDaiDien"));return params("AnhDaiDien",path);
    }
    public Path find(String name,nguoithaotac actor) {
        Path file=storage.file(name);
        if(repository.findPhotoAccess(params("owner",actor.getId(),"path","/media/"+name,"staff",actor.admin()||"nhan_vien".equals(actor.getRole())&&actor.getStaffId()!=null)).isEmpty()||!Files.isRegularFile(file)) throw new LoiApi(404,"Không tìm thấy ảnh.");
        return file;
    }
}
