package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestUpdatePurchaseOrderDTO(
        @NotNull(message = "Supplier ID is required")
        Long supplierId) {
}
