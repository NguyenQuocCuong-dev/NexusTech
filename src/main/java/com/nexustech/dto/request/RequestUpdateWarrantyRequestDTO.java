package com.nexustech.dto.request;

import com.nexustech.enums.WarrantyRequestStatusEnum;

import jakarta.validation.constraints.Size;

public record RequestUpdateWarrantyRequestDTO(
        Long intakeByAccountId,

        Long assignedToAccountId,

        @Size(max = 1000, message = "Description must not exceed 1000 characters")
        String description,

        WarrantyRequestStatusEnum status) {
}
