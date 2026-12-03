package com.nexustech.dto.response;

public record ResponseCreateNewUserDTO(
        Long id,
        ResponseCreateNewAccountDTO account) {

}
