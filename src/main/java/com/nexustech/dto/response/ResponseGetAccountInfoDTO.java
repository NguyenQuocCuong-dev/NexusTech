package com.nexustech.dto.response;

import java.time.LocalDateTime;
import java.util.List;

import com.nexustech.enums.AccountStatusEnum;

public record ResponseGetAccountInfoDTO(
        Long id,
        String userName,
        String email,
        AccountStatusEnum status,
        String phone,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<String> address) {
}
