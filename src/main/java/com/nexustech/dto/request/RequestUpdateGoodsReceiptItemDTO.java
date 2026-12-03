package com.nexustech.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestUpdateGoodsReceiptItemDTO(
        @Min(value = 0, message = "Quantity expected must be non-negative")
        Integer quantityExpected,

        @NotNull(message = "Quantity received is required")
        @Min(value = 0, message = "Quantity received must be non-negative")
        Integer quantityReceived,

        @Size(max = 500, message = "Discrepancy note must not exceed 500 characters")
        String discrepancyNote) {
}
