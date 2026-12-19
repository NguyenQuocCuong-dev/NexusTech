package NexusTech.user.dto;

public record AdminUserSummary(
    Long id,
    String name,
    String email,
    String phone,
    String role,
    String tier,
    int orderCount,
    long totalSpent
) {
}
