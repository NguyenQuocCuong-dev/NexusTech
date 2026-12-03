package com.nexustech.dto.request;

import com.nexustech.enums.SupplierStatusEnum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestUpdateSupplierDTO(
        @NotBlank(message = "Supplier name is required")
        @Size(max = 150, message = "Supplier name must not exceed 150 characters")
        String name,

        @Size(max = 500, message = "Contact info must not exceed 500 characters")
        String contactInfo,

        SupplierStatusEnum status) {
}
