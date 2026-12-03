package com.nexustech.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nexustech.enums.OrderChannelEnum;
import com.nexustech.enums.OrderStatusEnum;

public record ResponseOrderDTO(
        Long id,
        OrderChannelEnum channel,
        Long accountId,
        Long createdByAccountId,
        Long storeId,
        String storeName,
        OrderStatusEnum status,
        String cancelReason,
        BigDecimal totalAmount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
}
