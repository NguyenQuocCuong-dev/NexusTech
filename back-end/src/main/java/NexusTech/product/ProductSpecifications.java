package NexusTech.product;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;

public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    public static Specification<Product> withFilters(
        String query,
        String category,
        String brand,
        Boolean featured
    ) {
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (Boolean.TRUE.equals(featured)) {
                predicates.add(cb.isTrue(root.get("featured")));
            }

            if (category != null && !category.isBlank()) {
                String catNorm = category.trim().toLowerCase(Locale.ROOT);
                if (!catNorm.equals("all") && !catNorm.equals("khuyen-mai") && !catNorm.equals("thu-cu")) {
                    predicates.add(cb.equal(cb.lower(root.get("category")), catNorm));
                }
            }

            if (brand != null && !brand.isBlank()) {
                String brandNorm = brand.trim().toLowerCase(Locale.ROOT);
                if (!brandNorm.equals("all")) {
                    predicates.add(cb.like(cb.lower(root.get("brand")), "%" + escapeLike(brandNorm) + "%", '\\'));
                }
            }

            if (query != null && !query.isBlank()) {
                String pattern = "%" + escapeLike(query.trim().toLowerCase(Locale.ROOT)) + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("name")), pattern, '\\'),
                    cb.like(cb.lower(root.get("brand")), pattern, '\\'),
                    cb.like(cb.lower(root.get("category")), pattern, '\\'),
                    cb.like(cb.lower(cb.coalesce(root.get("specsText"), "")), pattern, '\\')
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static String escapeLike(String input) {
        return input
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_");
    }
}
