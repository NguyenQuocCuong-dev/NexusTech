package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.OrderStatusEnum;

public record ResponseOrderStatusHistoryDTO(
        Long id,
        Long orderId,
        OrderStatusEnum status,
        Long changedByAccountId,
        LocalDateTime changedAt) {
}
