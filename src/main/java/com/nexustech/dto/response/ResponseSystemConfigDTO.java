package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseSystemConfigDTO(
        Long id,
        String configKey,
        String configValue,
        Long updatedByAccountId,
        LocalDateTime updatedAt) {
}
