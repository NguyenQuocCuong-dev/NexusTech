package com.nexustech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateSystemConfigDTO(
        @NotBlank(message = "Config key is required")
        @Size(max = 150, message = "Config key must not exceed 150 characters")
        String configKey,

        String configValue,

        Long updatedByAccountId) {
}
