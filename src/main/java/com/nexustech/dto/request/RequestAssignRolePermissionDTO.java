package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestAssignRolePermissionDTO(
        @NotNull(message = "Role ID is required")
        Long roleId,

        @NotNull(message = "Permission ID is required")
        Long permissionId,

        Long grantedByAccountId) {
}
