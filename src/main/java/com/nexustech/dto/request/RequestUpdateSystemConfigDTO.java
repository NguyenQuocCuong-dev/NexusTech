package com.nexustech.dto.request;

public record RequestUpdateSystemConfigDTO(
        String configValue,

        Long updatedByAccountId) {
}
