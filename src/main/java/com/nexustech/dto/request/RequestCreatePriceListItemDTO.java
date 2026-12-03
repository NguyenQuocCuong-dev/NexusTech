package com.nexustech.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record RequestCreatePriceListItemDTO(
        @NotNull(message = "Price list ID is required")
        Long priceListId,

        @NotNull(message = "Product variant ID is required")
        Long productVariantId,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = true, message = "Price must be non-negative")
        BigDecimal price) {
}
