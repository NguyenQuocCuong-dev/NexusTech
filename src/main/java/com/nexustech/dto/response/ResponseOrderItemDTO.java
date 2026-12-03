package com.nexustech.dto.response;

import java.math.BigDecimal;

public record ResponseOrderItemDTO(
        Long id,
        Long orderId,
        Long productVariantId,
        String productVariantSku,
        Integer quantity,
        BigDecimal unitPrice) {
}
