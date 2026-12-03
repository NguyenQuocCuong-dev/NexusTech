package com.nexustech.dto.request;

import com.nexustech.enums.DeliveryStatusEnum;

import jakarta.validation.constraints.Size;

public record RequestUpdateDeliveryDTO(
        Long assignedByAccountId,

        Long confirmedByAccountId,

        @Size(max = 150, message = "Carrier must not exceed 150 characters")
        String carrier,

        DeliveryStatusEnum status) {
}
