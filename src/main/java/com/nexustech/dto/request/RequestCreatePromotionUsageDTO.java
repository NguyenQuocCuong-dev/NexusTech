package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestCreatePromotionUsageDTO(
        @NotNull(message = "Promotion ID is required")
        Long promotionId,

        @NotNull(message = "Order ID is required")
        Long orderId,

        Long customerId) {
}
