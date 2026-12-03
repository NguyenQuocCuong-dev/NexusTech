package com.nexustech.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record RequestUpdatePurchaseOrderItemDTO(
        @NotNull(message = "Quantity ordered is required")
        @Min(value = 1, message = "Quantity ordered must be at least 1")
        Integer quantityOrdered,

        @DecimalMin(value = "0.0", inclusive = true, message = "Unit cost must be non-negative")
        BigDecimal unitCost) {
}
