package NexusTech.auth.dto;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
    @Size(min = 2, max = 120, message = "Họ và tên phải từ 2 đến 120 ký tự")
    String fullName,
    String phone,
    String email
) {
}
