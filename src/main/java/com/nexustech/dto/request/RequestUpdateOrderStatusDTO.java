package com.nexustech.dto.request;

import com.nexustech.enums.OrderStatusEnum;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestUpdateOrderStatusDTO(
        @NotNull(message = "Order status is required")
        OrderStatusEnum status,

        Long changedByAccountId,

        @Size(max = 500, message = "Cancel reason must not exceed 500 characters")
        String cancelReason) {
}
