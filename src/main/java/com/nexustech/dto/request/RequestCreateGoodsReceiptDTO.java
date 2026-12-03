package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestCreateGoodsReceiptDTO(
        Long purchaseOrderId,

        @NotNull(message = "Store ID is required")
        Long storeId,

        @NotNull(message = "Created by account ID is required")
        Long createdByAccountId) {
}
