package com.nexustech.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateRepairRecordDTO(
        @NotNull(message = "Warranty request ID is required")
        Long warrantyRequestId,

        Long technicianAccountId,

        @Size(max = 1000, message = "Diagnosis must not exceed 1000 characters")
        String diagnosis,

        @Size(max = 1000, message = "Work performed must not exceed 1000 characters")
        String workPerformed,

        @DecimalMin(value = "0.0", inclusive = true, message = "Cost must be non-negative")
        BigDecimal cost) {
}
