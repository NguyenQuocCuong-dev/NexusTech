package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateDeliveryDTO(
        @NotNull(message = "Order ID is required")
        Long orderId,

        Long assignedByAccountId,

        @Size(max = 150, message = "Carrier must not exceed 150 characters")
        String carrier) {
}
