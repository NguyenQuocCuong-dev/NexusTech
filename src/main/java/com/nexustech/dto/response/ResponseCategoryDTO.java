package com.nexustech.dto.response;

import com.nexustech.enums.CategoryStatusEnum;

public record ResponseCategoryDTO(
        Long id,
        String name,
        Long parentId,
        String parentName,
        CategoryStatusEnum status) {
}
