package com.nexustech.dto.response;

import java.math.BigDecimal;

import com.nexustech.enums.ProductVariantStatusEnum;

public record ResponseProductVariantDTO(
        Long id,
        Long productId,
        String productName,
        String sku,
        String attributes,
        BigDecimal basePrice,
        ProductVariantStatusEnum status) {
}
