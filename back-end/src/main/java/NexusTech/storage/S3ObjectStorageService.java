package NexusTech.storage;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * S3-compatible Object Storage implementation (MinIO / AWS S3 / Cloudflare R2)
 * sử dụng AWS Signature Version 4 (SigV4) thuần Java 21 HttpClient.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "s3")
public class S3ObjectStorageService implements StorageService {

    private static final DateTimeFormatter AMZ_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");
    private static final DateTimeFormatter DATE_STAMP_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final StorageProperties properties;
    private final ImageFileValidator imageFileValidator;
    private final HttpClient httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(10))
        .build();

    @Override
    public StoredFile storeImage(MultipartFile file) {
        ImageFileValidator.ValidatedImage validated = imageFileValidator.validate(file);
        String objectKey = "products/" + UUID.randomUUID() + validated.extension();

        try {
            HttpRequest request = buildSignedRequest("PUT", objectKey, validated.bytes(), validated.contentType());
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Object Storage trả về lỗi HTTP " + response.statusCode());
            }
        } catch (IllegalStateException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tải ảnh lên Object Storage (MinIO/S3).", ex);
        }

        String prefix = properties.getS3().getPublicUrlPrefix().replaceAll("/+$", "");
        String publicUrl = prefix + "/" + objectKey;
        return new StoredFile(objectKey, publicUrl, validated.contentType(), validated.bytes().length);
    }

    @Override
    public void delete(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        try {
            HttpRequest request = buildSignedRequest("DELETE", objectKey, new byte[0], null);
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400 && response.statusCode() != 404) {
                log.warn("Xóa object S3 [{}] thất bại: HTTP {}", objectKey, response.statusCode());
            }
        } catch (Exception ex) {
            log.warn("Không thể xóa object S3 [{}]: {}", objectKey, ex.getMessage());
        }
    }

    private HttpRequest buildSignedRequest(String method, String objectKey, byte[] payload, String contentType)
        throws Exception {
        StorageProperties.S3Properties s3 = properties.getS3();
        String endpoint = s3.getEndpoint().replaceAll("/+$", "");
        String canonicalUri = "/" + s3.getBucket() + "/" + objectKey;
        URI uri = URI.create(endpoint + canonicalUri);

        String host = uri.getPort() > 0 ? uri.getHost() + ":" + uri.getPort() : uri.getHost();
        ZonedDateTime now = ZonedDateTime.now(ZoneOffset.UTC);
        String amzDate = AMZ_DATE_FMT.format(now);
        String dateStamp = DATE_STAMP_FMT.format(now);
        String payloadHash = sha256Hex(payload);

        String canonicalHeaders = "host:" + host + "\n"
            + "x-amz-content-sha256:" + payloadHash + "\n"
            + "x-amz-date:" + amzDate + "\n";
        String signedHeaders = "host;x-amz-content-sha256;x-amz-date";

        String canonicalRequest = method + "\n"
            + canonicalUri + "\n"
            + "\n"
            + canonicalHeaders + "\n"
            + signedHeaders + "\n"
            + payloadHash;

        String credentialScope = dateStamp + "/" + s3.getRegion() + "/s3/aws4_request";
        String stringToSign = "AWS4-HMAC-SHA256\n"
            + amzDate + "\n"
            + credentialScope + "\n"
            + sha256Hex(canonicalRequest.getBytes(StandardCharsets.UTF_8));

        byte[] signingKey = getSignatureKey(s3.getSecretKey(), dateStamp, s3.getRegion(), "s3");
        String signature = HexFormat.of().formatHex(hmacSha256(signingKey, stringToSign));

        String authorization = "AWS4-HMAC-SHA256 Credential=" + s3.getAccessKey() + "/" + credentialScope
            + ", SignedHeaders=" + signedHeaders
            + ", Signature=" + signature;

        HttpRequest.Builder builder = HttpRequest.newBuilder(uri)
            .timeout(Duration.ofSeconds(30))
            .header("x-amz-date", amzDate)
            .header("x-amz-content-sha256", payloadHash)
            .header("Authorization", authorization);

        if (contentType != null && !contentType.isBlank()) {
            builder.header("Content-Type", contentType);
        }

        if ("PUT".equals(method)) {
            builder.PUT(HttpRequest.BodyPublishers.ofByteArray(payload));
        } else if ("DELETE".equals(method)) {
            builder.DELETE();
        }
        return builder.build();
    }

    private String sha256Hex(byte[] data) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        return HexFormat.of().formatHex(digest.digest(data));
    }

    private byte[] hmacSha256(byte[] key, String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }

    private byte[] getSignatureKey(String secretKey, String dateStamp, String region, String service) throws Exception {
        byte[] kSecret = ("AWS4" + secretKey).getBytes(StandardCharsets.UTF_8);
        byte[] kDate = hmacSha256(kSecret, dateStamp);
        byte[] kRegion = hmacSha256(kDate, region);
        byte[] kService = hmacSha256(kRegion, service);
        return hmacSha256(kService, "aws4_request");
    }
}
