package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateWarrantyRequestDTO(
        @NotNull(message = "Customer ID is required")
        Long customerId,

        Long orderItemId,

        Long productVariantId,

        Long intakeByAccountId,

        @Size(max = 1000, message = "Description must not exceed 1000 characters")
        String description) {
}
