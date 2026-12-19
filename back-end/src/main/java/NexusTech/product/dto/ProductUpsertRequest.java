package NexusTech.product.dto;

import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProductUpsertRequest(
    @NotBlank(message = "Tên sản phẩm không được để trống")
    String name,

    String slug,

    @NotBlank(message = "Thương hiệu không được để trống")
    String brand,

    @NotBlank(message = "Danh mục không được để trống")
    String category,

    @NotNull(message = "Giá bán không được để trống")
    @Min(value = 0, message = "Giá bán phải >= 0")
    Long price,

    Long originalPrice,
    String badge,
    Integer stock,
    String imageUrl,
    List<String> specs,
    String promoText,
    String description,
    Boolean featured
) {
}
