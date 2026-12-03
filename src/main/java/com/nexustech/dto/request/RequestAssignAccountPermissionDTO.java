package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestAssignAccountPermissionDTO(
        @NotNull(message = "Account ID is required")
        Long accountId,

        @NotNull(message = "Permission ID is required")
        Long permissionId,

        Long grantedByAccountId) {
}
