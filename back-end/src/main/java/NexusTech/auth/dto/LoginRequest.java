package NexusTech.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
    @NotBlank(message = "Vui lòng nhập Email hoặc Số điện thoại")
    String identifier,

    @NotBlank(message = "Vui lòng nhập mật khẩu")
    String password
) {
}
