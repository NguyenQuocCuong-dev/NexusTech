package com.nexustech.dto.request;

import com.nexustech.enums.StoreTypeEnum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateStoreDTO(
        @NotBlank(message = "Store name is required")
        @Size(max = 150, message = "Store name must not exceed 150 characters")
        String name,

        StoreTypeEnum type,

        @Size(max = 500, message = "Address must not exceed 500 characters")
        String address) {
}
