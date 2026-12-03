package com.nexustech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestRejectPurchaseOrderDTO(
        @NotNull(message = "Approved by account ID is required")
        Long approvedByAccountId,

        @NotBlank(message = "Rejection reason is required")
        @Size(max = 500, message = "Rejection reason must not exceed 500 characters")
        String rejectionReason) {
}
