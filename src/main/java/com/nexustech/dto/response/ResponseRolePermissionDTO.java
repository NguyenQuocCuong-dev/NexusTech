package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseRolePermissionDTO(
        Long roleId,
        String roleName,
        Long permissionId,
        String permissionKey,
        Long grantedByAccountId,
        LocalDateTime grantedAt) {
}
