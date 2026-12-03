package com.nexustech.dto.request;

import java.math.BigDecimal;

import com.nexustech.enums.PaymentStatusEnum;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreatePaymentDTO(
        @NotNull(message = "Order ID is required")
        Long orderId,

        @Size(max = 50, message = "Method must not exceed 50 characters")
        String method,

        PaymentStatusEnum status,

        @DecimalMin(value = "0.0", inclusive = true, message = "Amount must be non-negative")
        BigDecimal amount,

        Long recordedByAccountId,

        @Size(max = 255, message = "Transaction reference must not exceed 255 characters")
        String transactionRef) {
}
