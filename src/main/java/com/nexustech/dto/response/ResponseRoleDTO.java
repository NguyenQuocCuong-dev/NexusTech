package com.nexustech.dto.response;

import java.time.LocalDateTime;

import com.nexustech.enums.RoleStatusEnum;

public record ResponseRoleDTO(
        Long id,
        String name,
        String description,
        boolean systemProtected,
        RoleStatusEnum status,
        LocalDateTime createdAt) {
}
