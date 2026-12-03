package com.nexustech.dto.request;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreatePriceListDTO(
        @Size(max = 255, message = "Price list name must not exceed 255 characters")
        String name,

        @NotNull(message = "Proposed by account ID is required")
        Long proposedByAccountId,

        LocalDateTime effectiveFrom) {
}
