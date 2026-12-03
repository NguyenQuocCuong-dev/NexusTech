package com.nexustech.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestCreateCustomerAddressDTO(
        @NotNull(message = "Customer ID is required")
        Long customerId,

        @Size(max = 150, message = "Recipient name must not exceed 150 characters")
        String recipientName,

        @Size(max = 20, message = "Phone must not exceed 20 characters")
        String phone,

        @Size(max = 500, message = "Address line must not exceed 500 characters")
        String addressLine,

        Boolean defaultAddress) {
}
