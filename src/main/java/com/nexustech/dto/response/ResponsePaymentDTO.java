package com.nexustech.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nexustech.enums.PaymentStatusEnum;

public record ResponsePaymentDTO(
        Long id,
        Long orderId,
        String method,
        PaymentStatusEnum status,
        BigDecimal amount,
        Long recordedByAccountId,
        String transactionRef,
        LocalDateTime createdAt) {
}
