package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestExecuteRefundRequestDTO(
        @NotNull(message = "Executed by account ID is required")
        Long executedByAccountId) {
}
