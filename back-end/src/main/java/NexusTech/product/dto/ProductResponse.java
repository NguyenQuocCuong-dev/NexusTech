package NexusTech.product.dto;

import java.util.Arrays;
import java.util.List;

import NexusTech.product.Product;

public record ProductResponse(
    Long id,
    String slug,
    String name,
    String brand,
    String category,
    Long price,
    Long originalPrice,
    Integer discountPercent,
    String badge,
    Double rating,
    Integer reviewCount,
    Integer stock,
    String imageUrl,
    List<String> specs,
    String promoText,
    String description,
    Boolean featured
) {
    public static ProductResponse from(Product p) {
        int discount = 0;
        if (p.getOriginalPrice() != null && p.getOriginalPrice() > p.getPrice() && p.getOriginalPrice() > 0) {
            discount = (int) Math.round(((p.getOriginalPrice() - p.getPrice()) * 100.0) / p.getOriginalPrice());
        }

        List<String> specList = p.getSpecsText() == null || p.getSpecsText().isBlank()
            ? List.of()
            : Arrays.stream(p.getSpecsText().split("\\|"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        return new ProductResponse(
            p.getId(),
            p.getSlug(),
            p.getName(),
            p.getBrand(),
            p.getCategory(),
            p.getPrice(),
            p.getOriginalPrice(),
            discount,
            p.getBadge(),
            p.getRating(),
            p.getReviewCount(),
            p.getStock(),
            p.getImageUrl(),
            specList,
            p.getPromoText(),
            p.getDescription(),
            p.getFeatured()
        );
    }
}
