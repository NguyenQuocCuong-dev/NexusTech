package com.nexustech.dto.request;

import java.math.BigDecimal;

import com.nexustech.enums.ProductVariantStatusEnum;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateProductVariantDTO(
        @NotNull(message = "Product ID is required")
        Long productId,

        @Size(max = 100, message = "SKU must not exceed 100 characters")
        String sku,

        @Size(max = 2000, message = "Attributes must not exceed 2000 characters")
        String attributes,

        @DecimalMin(value = "0.0", inclusive = true, message = "Base price must be non-negative")
        BigDecimal basePrice,

        ProductVariantStatusEnum status) {
}
