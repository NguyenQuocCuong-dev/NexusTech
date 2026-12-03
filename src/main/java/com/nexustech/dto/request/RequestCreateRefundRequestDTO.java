package com.nexustech.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateRefundRequestDTO(
        @NotNull(message = "Payment ID is required")
        Long paymentId,

        @NotNull(message = "Requested by account ID is required")
        Long requestedByAccountId,

        @Size(max = 500, message = "Reason must not exceed 500 characters")
        String reason,

        @DecimalMin(value = "0.0", inclusive = false, message = "Refund amount must be positive")
        BigDecimal amount) {
}
