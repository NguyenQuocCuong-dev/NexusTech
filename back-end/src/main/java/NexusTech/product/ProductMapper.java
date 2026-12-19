package NexusTech.product;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import NexusTech.product.dto.ProductResponse;
import NexusTech.product.dto.ProductUpsertRequest;

@Mapper(componentModel = "spring", imports = Locale.class)
public interface ProductMapper {

    @Mapping(target = "discountPercent", expression = "java(computeDiscountPercent(product))")
    @Mapping(target = "specs", expression = "java(parseSpecs(product.getSpecsText()))")
    ProductResponse toResponse(Product product);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "rating", ignore = true)
    @Mapping(target = "reviewCount", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "slug", source = "slug")
    @Mapping(target = "name", expression = "java(req.name().trim())")
    @Mapping(target = "brand", expression = "java(req.brand().trim())")
    @Mapping(target = "category", expression = "java(req.category().trim().toLowerCase(Locale.ROOT))")
    @Mapping(target = "stock", expression = "java(req.stock() != null ? req.stock() : 10)")
    @Mapping(target = "specsText", expression = "java(joinSpecs(req.specs()))")
    @Mapping(target = "featured", expression = "java(Boolean.TRUE.equals(req.featured()))")
    void updateEntity(ProductUpsertRequest req, String slug, @MappingTarget Product target);

    default Integer computeDiscountPercent(Product p) {
        if (p.getOriginalPrice() != null && p.getPrice() != null
            && p.getOriginalPrice() > p.getPrice() && p.getOriginalPrice() > 0) {
            return (int) Math.round(((p.getOriginalPrice() - p.getPrice()) * 100.0) / p.getOriginalPrice());
        }
        return 0;
    }

    default List<String> parseSpecs(String specsText) {
        if (specsText == null || specsText.isBlank()) {
            return List.of();
        }
        return Arrays.stream(specsText.split("\\|"))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
    }

    default String joinSpecs(List<String> specs) {
        return specs != null ? String.join("|", specs) : null;
    }

    default Locale rootLocale() {
        return Locale.ROOT;
    }
}
