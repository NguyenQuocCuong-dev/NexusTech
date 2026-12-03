package com.nexustech.dto.request;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record RequestCreatePromotionDTO(
        @Size(max = 100, message = "Promotion code must not exceed 100 characters")
        String code,

        @Size(max = 255, message = "Promotion name must not exceed 255 characters")
        String name,

        @Size(max = 50, message = "Discount type must not exceed 50 characters")
        String discountType,

        @DecimalMin(value = "0.0", inclusive = false, message = "Discount value must be positive")
        BigDecimal discountValue,

        LocalDateTime startAt,

        LocalDateTime endAt,

        @Min(value = 1, message = "Usage limit must be at least 1")
        Integer usageLimit,

        Long createdByAccountId) {
}
