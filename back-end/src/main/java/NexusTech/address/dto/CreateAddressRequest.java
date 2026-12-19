package NexusTech.address.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateAddressRequest(
    String label,

    @NotBlank(message = "Tên người nhận không được để trống")
    String name,

    @NotBlank(message = "Số điện thoại không được để trống")
    String phone,

    @NotBlank(message = "Địa chỉ không được để trống")
    String address,

    Boolean isDefault
) {
}
