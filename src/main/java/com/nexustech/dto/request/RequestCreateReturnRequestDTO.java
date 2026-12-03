package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateReturnRequestDTO(
        @NotNull(message = "Order item ID is required")
        Long orderItemId,

        @NotNull(message = "Customer ID is required")
        Long customerId,

        @Size(max = 500, message = "Reason must not exceed 500 characters")
        String reason) {
}
