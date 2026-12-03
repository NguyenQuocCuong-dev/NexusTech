package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.PurchaseOrderStatusEnum;

public record ResponsePurchaseOrderDTO(
        Long id,
        Long supplierId,
        String supplierName,
        Long createdByAccountId,
        Long approvedByAccountId,
        PurchaseOrderStatusEnum status,
        LocalDateTime submittedAt,
        LocalDateTime approvedAt,
        String rejectionReason,
        LocalDateTime createdAt) {
}
