package NexusTech.storage;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ImageFileValidator {

    private final StorageProperties storageProperties;

    public record ValidatedImage(
        byte[] bytes,
        String contentType,
        String extension
    ) {
    }

    public ValidatedImage validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn tệp hình ảnh để tải lên.");
        }
        if (file.getSize() > storageProperties.getMaxSizeBytes()) {
            long maxMb = Math.max(1, storageProperties.getMaxSizeBytes() / (1024 * 1024));
            throw new IllegalArgumentException("Kích thước ảnh tối đa là " + maxMb + "MB.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new IllegalStateException("Không thể đọc nội dung tệp tải lên.", ex);
        }

        return detectByMagicBytes(bytes);
    }

    public ValidatedImage detectByMagicBytes(byte[] bytes) {
        if (bytes == null || bytes.length < 12) {
            throw new IllegalArgumentException("Tệp hình ảnh không hợp lệ hoặc bị hỏng.");
        }

        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF
            && (bytes[1] & 0xFF) == 0xD8
            && (bytes[2] & 0xFF) == 0xFF) {
            return new ValidatedImage(bytes, "image/jpeg", ".jpg");
        }

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((bytes[0] & 0xFF) == 0x89
            && bytes[1] == 0x50
            && bytes[2] == 0x4E
            && bytes[3] == 0x47
            && bytes[4] == 0x0D
            && bytes[5] == 0x0A
            && bytes[6] == 0x1A
            && bytes[7] == 0x0A) {
            return new ValidatedImage(bytes, "image/png", ".png");
        }

        // GIF: GIF87a hoặc GIF89a
        String header6 = new String(bytes, 0, 6, StandardCharsets.US_ASCII);
        if ("GIF87a".equals(header6) || "GIF89a".equals(header6)) {
            return new ValidatedImage(bytes, "image/gif", ".gif");
        }

        // WebP: RIFF....WEBP
        String riff = new String(bytes, 0, 4, StandardCharsets.US_ASCII);
        String webp = new String(bytes, 8, 4, StandardCharsets.US_ASCII);
        if ("RIFF".equals(riff) && "WEBP".equals(webp)) {
            return new ValidatedImage(bytes, "image/webp", ".webp");
        }

        // AVIF: ....ftypavif hoặc ....ftypavis
        String ftyp = new String(bytes, 4, 4, StandardCharsets.US_ASCII);
        String brand = new String(bytes, 8, 4, StandardCharsets.US_ASCII);
        if ("ftyp".equals(ftyp) && ("avif".equals(brand) || "avis".equals(brand))) {
            return new ValidatedImage(bytes, "image/avif", ".avif");
        }

        throw new IllegalArgumentException(
            "Định dạng tệp không hợp lệ. Chỉ chấp nhận ảnh thật JPG, PNG, WEBP, GIF hoặc AVIF."
        );
    }
}
