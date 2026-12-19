package NexusTech.voucher.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateVoucherRequest(
    @NotBlank(message = "Mã voucher không được để trống")
    String code,

    @NotNull(message = "Giá trị giảm giá không được để trống")
    @Min(value = 1, message = "Giá trị giảm giá phải lớn hơn 0")
    Long discountAmount,

    String conditionText
) {
}
