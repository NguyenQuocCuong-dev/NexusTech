package com.nexustech.dto.request;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Size;

public record RequestUpdatePriceListDTO(
        @Size(max = 255, message = "Price list name must not exceed 255 characters")
        String name,

        LocalDateTime effectiveFrom) {
}
