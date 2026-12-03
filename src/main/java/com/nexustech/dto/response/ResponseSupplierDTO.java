package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.SupplierStatusEnum;

public record ResponseSupplierDTO(
        Long id,
        String name,
        String contactInfo,
        SupplierStatusEnum status,
        LocalDateTime createdAt) {
}
