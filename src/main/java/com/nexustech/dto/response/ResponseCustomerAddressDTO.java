package com.nexustech.dto.response;

import java.time.LocalDateTime;

public record ResponseCustomerAddressDTO(
        Long id,
        Long customerId,
        String recipientName,
        String phone,
        String addressLine,
        boolean defaultAddress,
        LocalDateTime createdAt) {
}
