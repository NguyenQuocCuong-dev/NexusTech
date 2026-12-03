package com.nexustech.dto.request;

import com.nexustech.enums.CategoryStatusEnum;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateCategoryDTO(
        @NotBlank(message = "Category name is required")
        @Size(max = 150, message = "Category name must not exceed 150 characters")
        String name,

        Long parentId,

        CategoryStatusEnum status) {
}
