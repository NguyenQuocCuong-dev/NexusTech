package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseAccountPermissionDTO(
        Long accountId,
        String accountUserName,
        Long permissionId,
        String permissionKey,
        Long grantedByAccountId,
        LocalDateTime grantedAt) {
}
