package NexusTech.product;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import NexusTech.common.ApiResponse;
import NexusTech.storage.StorageService;
import NexusTech.storage.StoredFile;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/admin/uploads")
@RequiredArgsConstructor
public class UploadController {

    private final StorageService storageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadImage(
        @RequestParam("file") MultipartFile file
    ) {
        StoredFile stored = storageService.storeImage(file);
        return ResponseEntity.ok(
            ApiResponse.ok("Tải ảnh lên thành công", Map.of(
                "url", stored.url(),
                "key", stored.objectKey(),
                "contentType", stored.contentType(),
                "size", stored.size()
            ))
        );
    }
}
