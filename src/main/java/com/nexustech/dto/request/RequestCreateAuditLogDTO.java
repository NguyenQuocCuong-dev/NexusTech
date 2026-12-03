package com.nexustech.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequestCreateAuditLogDTO(
        Long actorAccountId,

        @NotBlank(message = "Action is required")
        @Size(max = 150, message = "Action must not exceed 150 characters")
        String action,

        @Size(max = 100, message = "Entity type must not exceed 100 characters")
        String entityType,

        Long entityId,

        String metadata) {
}
