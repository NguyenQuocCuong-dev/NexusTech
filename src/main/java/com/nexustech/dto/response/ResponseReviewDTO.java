package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.ReviewStatusEnum;

public record ResponseReviewDTO(
        Long id,
        Long customerId,
        Long productId,
        String productName,
        Long orderItemId,
        Long moderatedByAccountId,
        Integer rating,
        String comment,
        ReviewStatusEnum status,
        LocalDateTime createdAt) {
}
