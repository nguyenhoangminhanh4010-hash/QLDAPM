package com.example.demo.service;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import javax.imageio.*;
import javax.imageio.stream.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
@Service
public class luuanhService {
    private final Path directory;
    public luuanhService(@Value("${mia.photos}") String directory) { this.directory=Path.of(directory).toAbsolutePath().normalize(); }
    public Path file(String name) {
        if(!name.matches("[0-9a-f-]{36}\\.webp")) throw new LoiApi(404,"Không tìm thấy ảnh.");return directory.resolve(name);
    }
    public void remove(Object path) {
        if(!(path instanceof String text)||!text.matches("/media/[0-9a-f-]{36}\\.webp")) return;
        try { Files.deleteIfExists(file(text.substring(7))); } catch(IOException ex) { org.slf4j.LoggerFactory.getLogger(getClass()).warn("Không thể dọn ảnh cũ",ex); }
    }
    public String save(byte[] bytes) {
        if(bytes==null||bytes.length==0) throw new LoiApi(400,"Vui lòng chọn một ảnh JPG, PNG hoặc WebP.");
        if(bytes.length>5*1024*1024) throw new LoiApi(413,"Ảnh quá lớn. Vui lòng chọn ảnh không quá 5 MB.");
        BufferedImage image;
        try(ImageInputStream stream=ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
            Iterator<ImageReader> readers=ImageIO.getImageReaders(stream);if(!readers.hasNext()) throw new IOException();
            ImageReader reader=readers.next();
            try {
                reader.setInput(stream);String format=reader.getFormatName().toLowerCase(Locale.ROOT);
                if(!java.util.List.of("jpeg","jpg","png","webp").contains(format)||(long)reader.getWidth(0)*reader.getHeight(0)>20000000L||reader.getNumImages(true)>1) throw new IOException();
                image=reader.read(0);
            } finally { reader.dispose(); }
        } catch(IOException|RuntimeException ex) { throw new LoiApi(400,"Ảnh không hợp lệ. Chọn JPG, PNG hoặc WebP, tối đa 20 triệu điểm ảnh."); }
        double ratio=Math.min(1,1024.0/Math.max(image.getWidth(),image.getHeight()));
        BufferedImage resized=new BufferedImage(Math.max(1,(int)(image.getWidth()*ratio)),Math.max(1,(int)(image.getHeight()*ratio)),BufferedImage.TYPE_INT_ARGB);
        Graphics2D g=resized.createGraphics();g.setRenderingHint(RenderingHints.KEY_INTERPOLATION,RenderingHints.VALUE_INTERPOLATION_BICUBIC);g.drawImage(image,0,0,resized.getWidth(),resized.getHeight(),null);g.dispose();
        resized=orient(resized,bytes);
        String name=UUID.randomUUID()+".webp";Path output=file(name);
        try {
            Files.createDirectories(directory);
            ImageWriter writer=ImageIO.getImageWritersByMIMEType("image/webp").next();
            try(OutputStream out=Files.newOutputStream(output,StandardOpenOption.CREATE_NEW);ImageOutputStream ios=ImageIO.createImageOutputStream(out)) {
                writer.setOutput(ios);ImageWriteParam options=writer.getDefaultWriteParam();
                options.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                String[] types=options.getCompressionTypes();
                if(types!=null) options.setCompressionType(Arrays.stream(types).filter(t->t.toLowerCase(Locale.ROOT).contains("lossy")).findFirst().orElse(types[0]));
                options.setCompressionQuality(.82f);writer.write(null,new IIOImage(resized,null,null),options);
            } finally { writer.dispose(); }
            return "/media/"+name;
        } catch(IOException|RuntimeException ex) { try { Files.deleteIfExists(output); } catch(IOException ignored) {}throw new LoiApi(503,"Không thể lưu ảnh."); }
    }
    private BufferedImage orient(BufferedImage image,byte[] source) {
        int orientation=1;
        try {
            var metadata=com.drew.imaging.ImageMetadataReader.readMetadata(new ByteArrayInputStream(source));
            var exif=metadata.getFirstDirectoryOfType(com.drew.metadata.exif.ExifIFD0Directory.class);
            if(exif!=null&&exif.containsTag(com.drew.metadata.exif.ExifIFD0Directory.TAG_ORIENTATION)) orientation=exif.getInt(com.drew.metadata.exif.ExifIFD0Directory.TAG_ORIENTATION);
        } catch(Exception ignored) { /* Ảnh không có EXIF vẫn hợp lệ. */ }
        if(orientation<2||orientation>8) return image;
        int width=image.getWidth(),height=image.getHeight();
        BufferedImage output=new BufferedImage(orientation>=5?height:width,orientation>=5?width:height,BufferedImage.TYPE_INT_ARGB);
        for(int y=0;y<height;y++) for(int x=0;x<width;x++) {
            int dx=x,dy=y;
            switch(orientation) {
                case 2->dx=width-1-x;
                case 3->{dx=width-1-x;dy=height-1-y;}
                case 4->dy=height-1-y;
                case 5->{dx=y;dy=x;}
                case 6->{dx=height-1-y;dy=x;}
                case 7->{dx=height-1-y;dy=width-1-x;}
                case 8->{dx=y;dy=width-1-x;}
            }
            output.setRGB(dx,dy,image.getRGB(x,y));
        }
        return output;
    }
}
