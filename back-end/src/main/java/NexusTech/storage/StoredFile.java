package NexusTech.storage;

public record StoredFile(
    String objectKey,
    String url,
    String contentType,
    long size
) {
}
