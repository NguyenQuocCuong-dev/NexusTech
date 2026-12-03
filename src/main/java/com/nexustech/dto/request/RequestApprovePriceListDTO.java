package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestApprovePriceListDTO(
        @NotNull(message = "Approved by account ID is required")
        Long approvedByAccountId) {
}
