package com.nexustech.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateProductImageDTO(
        @NotNull(message = "Product ID is required")
        Long productId,

        @NotBlank(message = "Image URL is required")
        @Size(max = 500, message = "Image URL must not exceed 500 characters")
        String url,

        @Min(value = 0, message = "Sort order must be greater than or equal to 0")
        Integer sortOrder) {
}
