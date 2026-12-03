package com.nexustech.dto.response;

public record ResponseProductImageDTO(
        Long id,
        Long productId,
        String url,
        Integer sortOrder) {
}
