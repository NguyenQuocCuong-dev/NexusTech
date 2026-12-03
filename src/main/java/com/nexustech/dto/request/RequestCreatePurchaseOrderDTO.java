package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestCreatePurchaseOrderDTO(
        @NotNull(message = "Supplier ID is required")
        Long supplierId,

        @NotNull(message = "Created by account ID is required")
        Long createdByAccountId) {
}
