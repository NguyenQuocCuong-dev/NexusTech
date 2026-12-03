package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;

public record RequestAssignAccountRoleDTO(
        @NotNull(message = "Account ID is required")
        Long accountId,

        @NotNull(message = "Role ID is required")
        Long roleId,

        Long assignedByAccountId) {
}
