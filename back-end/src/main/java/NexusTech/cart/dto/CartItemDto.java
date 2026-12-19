package NexusTech.cart.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record CartItemDto(
    String id,

    @NotBlank(message = "Tên sản phẩm không được để trống")
    String name,

    String variant,

    @Min(value = 0, message = "Giá không hợp lệ")
    long price,

    @Min(value = 0, message = "Giá gốc không hợp lệ")
    long originalPrice,

    @Min(value = 1, message = "Số lượng tối thiểu là 1")
    int qty,

    boolean selected
) {
}
