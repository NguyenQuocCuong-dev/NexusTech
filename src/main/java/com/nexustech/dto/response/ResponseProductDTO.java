package com.nexustech.dto.response;

import java.time.LocalDateTime;
import java.util.List;

import com.nexustech.enums.ProductStatusEnum;

public record ResponseProductDTO(
        Long id,
        String name,
        Long categoryId,
        String categoryName,
        Long brandId,
        String brandName,
        String description,
        ProductStatusEnum status,
        Long createdByAccountId,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<ResponseProductImageDTO> images) {
}
