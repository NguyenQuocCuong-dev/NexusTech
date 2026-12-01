package com.nexustech.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestUpdateAccountInforDTO(
        @NotBlank(message = "Username is required") @Size(max = 150, message = "Username must not exceed 150 characters") String userName,
        @NotBlank(message = "Email is required") @Email(message = "Invalid email format") @Size(max = 150, message = "Email must not exceed 150 characters") String email,
        @Size(max = 15, message = "Phone must not exceed 15 characters") String phone) {
}
