package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestProcessReturnRequestDTO(
        @NotNull(message = "Processed by account ID is required")
        Long processedByAccountId) {
}
