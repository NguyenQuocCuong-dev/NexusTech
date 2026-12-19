package NexusTech.storage;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "local", matchIfMissing = true)
public class LocalStorageService implements StorageService {

    private final StorageProperties properties;
    private final ImageFileValidator imageFileValidator;

    @Override
    public StoredFile storeImage(MultipartFile file) {
        ImageFileValidator.ValidatedImage validated = imageFileValidator.validate(file);
        String filename = UUID.randomUUID() + validated.extension();

        try {
            Path uploadDir = Paths.get(properties.getLocalDir()).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);
            Path target = uploadDir.resolve(filename).normalize();
            if (!target.startsWith(uploadDir)) {
                throw new IllegalArgumentException("Tên tệp không hợp lệ.");
            }
            Files.write(target, validated.bytes());
        } catch (IOException ex) {
            throw new IllegalStateException("Không thể lưu tệp hình ảnh lên máy chủ.", ex);
        }

        return new StoredFile(
            filename,
            "/uploads/" + filename,
            validated.contentType(),
            validated.bytes().length
        );
    }

    @Override
    public void delete(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        try {
            Path uploadDir = Paths.get(properties.getLocalDir()).toAbsolutePath().normalize();
            Path target = uploadDir.resolve(objectKey).normalize();
            if (target.startsWith(uploadDir)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ex) {
            log.warn("Không thể xóa tệp local [{}]: {}", objectKey, ex.getMessage());
        }
    }
}
