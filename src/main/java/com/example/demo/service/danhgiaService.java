package com.example.demo.service;
import java.util.*;
import com.example.demo.dto.yeucauDto;
import com.example.demo.entity.nguoithaotac;
import com.example.demo.repository.danhgiaRepository;
import static com.example.demo.repository.dulieuRepository.*;
import org.springframework.stereotype.Service;
@Service
public class danhgiaService {
    private final danhgiaRepository repository;
    private final GiaoDich transactions;
    public danhgiaService(danhgiaRepository repository,GiaoDich transactions) { this.repository=repository;this.transactions=transactions; }
    public Object reviews() { return Map.of("summary",first(repository.publicSummary(Map.of())),"items",repository.publicItems(Map.of())); }
    public Object eligible(nguoithaotac actor) { return repository.eligibleBookings(params("id",actor.getId())); }
    public Object admin(Map<String,Object> filters) {
        String q=Objects.toString(filters.getOrDefault("q",""),"").trim();if(q.length()>150) throw yeucauDto.invalid("Từ khóa");
        Integer stars=filters.containsKey("stars")?yeucauDto.id(filters.get("stars")):null;
        int page=filters.containsKey("page")?yeucauDto.id(filters.get("page")):1;
        if(stars!=null&&stars>5||page>100000) throw yeucauDto.invalid("Bộ lọc đánh giá");
        String search="%"+q.replace("~","~~").replace("%","~%").replace("_","~_").replace("[","~[")+"%";
        Map<String,Object> params=params("q",q,"search",search,"stars",stars,"offset",(page-1)*20);
        return Map.of("summary",first(repository.adminSummary(Map.of())),"distribution",repository.distribution(Map.of()),"totalFiltered",first(repository.filteredCount(params)).get("total"),"items",repository.filteredItems(params),"page",page,"pageSize",20);
    }
    public Object create(Map<String,Object> input,nguoithaotac actor) {
        Map<String,Object> values=yeucauDto.review(input);values.put("owner",actor.getId());
        return transactions.run(()->{
            Map<String,Object> params=params("id",values.get("MaLichHen")),booking=first(repository.findBookingForUpdate(params));
            if(booking==null||!Objects.equals(booking.get("MaKhachHang"),actor.getId())) throw new LoiApi(403,"Bạn chỉ được đánh giá lịch hẹn của mình.");
            if(!"hoan_thanh".equals(booking.get("TrangThai"))) throw new LoiApi(409,"Bạn có thể đánh giá sau khi lịch hẹn hoàn thành.");
            if(!repository.findExisting(params).isEmpty()) throw new LoiApi(409,"Lịch hẹn này đã được đánh giá.");
            return first(repository.insertReview(values));
        });
    }
}
