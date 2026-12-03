package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.ReturnRequestStatusEnum;

public record ResponseReturnRequestDTO(
        Long id,
        Long orderItemId,
        Long customerId,
        Long approvedByAccountId,
        Long processedByAccountId,
        String reason,
        ReturnRequestStatusEnum status,
        LocalDateTime approvedAt,
        LocalDateTime processedAt,
        LocalDateTime createdAt) {
}
