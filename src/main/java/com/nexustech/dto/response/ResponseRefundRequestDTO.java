package com.nexustech.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nexustech.enums.RefundRequestStatusEnum;

public record ResponseRefundRequestDTO(
        Long id,
        Long paymentId,
        Long requestedByAccountId,
        Long approvedByAccountId,
        Long executedByAccountId,
        String reason,
        BigDecimal amount,
        RefundRequestStatusEnum status,
        LocalDateTime approvedAt,
        LocalDateTime executedAt,
        LocalDateTime createdAt) {
}
