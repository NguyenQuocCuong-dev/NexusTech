package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseAuditLogDTO(
        Long id,
        Long actorAccountId,
        String actorUserName,
        String action,
        String entityType,
        Long entityId,
        String metadata,
        LocalDateTime createdAt) {
}
