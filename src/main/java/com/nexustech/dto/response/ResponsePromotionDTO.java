package com.nexustech.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.nexustech.enums.PromotionStatusEnum;

public record ResponsePromotionDTO(
        Long id,
        String code,
        String name,
        String discountType,
        BigDecimal discountValue,
        LocalDateTime startAt,
        LocalDateTime endAt,
        Integer usageLimit,
        Long createdByAccountId,
        Long approvedByAccountId,
        PromotionStatusEnum status,
        LocalDateTime approvedAt,
        LocalDateTime createdAt) {
}
