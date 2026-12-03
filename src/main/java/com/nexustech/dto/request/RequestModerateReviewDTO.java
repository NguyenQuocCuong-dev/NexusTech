package com.nexustech.dto.request;

import com.nexustech.enums.ReviewStatusEnum;

import jakarta.validation.constraints.NotNull;

public record RequestModerateReviewDTO(
        @NotNull(message = "Moderated by account ID is required")
        Long moderatedByAccountId,

        @NotNull(message = "Review status is required")
        ReviewStatusEnum status) {
}
