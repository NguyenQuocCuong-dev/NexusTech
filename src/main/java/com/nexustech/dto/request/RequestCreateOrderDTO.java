package com.nexustech.dto.request;

import java.math.BigDecimal;

import com.nexustech.enums.OrderChannelEnum;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record RequestCreateOrderDTO(
        @NotNull(message = "Order channel is required")
        OrderChannelEnum channel,

        Long accountId,

        Long createdByAccountId,

        Long storeId,

        @DecimalMin(value = "0.0", inclusive = true, message = "Total amount must be non-negative")
        BigDecimal totalAmount) {
}
