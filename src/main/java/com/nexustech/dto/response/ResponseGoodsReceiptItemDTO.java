package com.nexustech.dto.response;

public record ResponseGoodsReceiptItemDTO(
        Long id,
        Long goodsReceiptId,
        Long productVariantId,
        String productVariantSku,
        Integer quantityExpected,
        Integer quantityReceived,
        String discrepancyNote) {
}
