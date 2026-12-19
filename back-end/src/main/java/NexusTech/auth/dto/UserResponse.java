package NexusTech.auth.dto;

import NexusTech.user.User;

public record UserResponse(
    Long id,
    String name,
    String email,
    String phone,
    String role,
    String tier
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            user.getTier()
        );
    }
}
