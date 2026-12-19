package NexusTech.security;

public record AuthPrincipal(Long userId, String subject, String role) {
}
