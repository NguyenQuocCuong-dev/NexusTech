package com.nexustech.dto.response;

public record ResponseCreateNewAccountDTO(
        Long id,
        String userName,
        String email,
        String phone) {
}
