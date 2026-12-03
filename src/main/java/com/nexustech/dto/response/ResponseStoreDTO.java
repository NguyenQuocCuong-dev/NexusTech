package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.StoreTypeEnum;

public record ResponseStoreDTO(
        Long id,
        String name,
        StoreTypeEnum type,
        String address,
        LocalDateTime createdAt) {
}
