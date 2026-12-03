package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseAccountRoleDTO(
        Long accountId,
        String accountUserName,
        Long roleId,
        String roleName,
        Long assignedByAccountId,
        LocalDateTime assignedAt) {
}
