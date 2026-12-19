package NexusTech.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Getter;
import lombok.Setter;

@Component
@ConfigurationProperties(prefix = "app.storage")
@Getter
@Setter
public class StorageProperties {

    private String provider = "local"; // "local" hoặc "s3" (MinIO / AWS S3 / R2)
    private String localDir = "uploads";
    private long maxSizeBytes = 10L * 1024 * 1024; // 10MB
    private S3Properties s3 = new S3Properties();

    @Getter
    @Setter
    public static class S3Properties {
        private String endpoint = "http://localhost:9000";
        private String bucket = "nexustech-uploads";
        private String region = "us-east-1";
        private String accessKey = "minioadmin";
        private String secretKey = "minioadmin";
        private String publicUrlPrefix = "http://localhost:9000/nexustech-uploads";
    }
}
