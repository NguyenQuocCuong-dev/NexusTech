package com.nexustech.dto.response;

import java.util.List;

public record ResponseGetAllAccountInfoDTO(
        List<ResponseGetAccountInfoDTO> accounts) {
}
