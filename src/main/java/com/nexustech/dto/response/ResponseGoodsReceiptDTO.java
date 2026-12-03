package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.GoodsReceiptStatusEnum;

public record ResponseGoodsReceiptDTO(
        Long id,
        Long purchaseOrderId,
        Long storeId,
        String storeName,
        Long createdByAccountId,
        Long confirmedByAccountId,
        GoodsReceiptStatusEnum status,
        LocalDateTime confirmedAt,
        LocalDateTime createdAt) {
}
