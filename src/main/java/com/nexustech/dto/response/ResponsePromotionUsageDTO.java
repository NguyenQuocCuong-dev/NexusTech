package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponsePromotionUsageDTO(
        Long id,
        Long promotionId,
        String promotionCode,
        Long orderId,
        Long customerId,
        LocalDateTime usedAt) {
}
