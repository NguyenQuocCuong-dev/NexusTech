package NexusTech.storage;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {

    StoredFile storeImage(MultipartFile file);

    void delete(String objectKey);
}
