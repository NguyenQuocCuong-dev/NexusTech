package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestCloseRepairRecordDTO(
        @NotNull(message = "Closed by account ID is required")
        Long closedByAccountId) {
}
