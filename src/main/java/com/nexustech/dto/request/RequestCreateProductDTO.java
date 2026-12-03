package com.nexustech.dto.request;

import com.nexustech.enums.ProductStatusEnum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateProductDTO(
        @NotBlank(message = "Product name is required")
        @Size(max = 255, message = "Product name must not exceed 255 characters")
        String name,

        Long categoryId,

        Long brandId,

        String description,

        ProductStatusEnum status,

        Long createdByAccountId) {
}
