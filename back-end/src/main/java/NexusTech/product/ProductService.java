package NexusTech.product;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.common.ConflictException;
import NexusTech.common.PageResponse;
import NexusTech.common.ResourceNotFoundException;
import NexusTech.config.CacheNames;
import NexusTech.product.dto.ProductResponse;
import NexusTech.product.dto.ProductUpsertRequest;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    @Cacheable(
        cacheNames = CacheNames.PRODUCTS_LIST,
        key = "(#query == null ? '' : #query.trim().toLowerCase()) + '|' + "
            + "(#category == null ? '' : #category.trim().toLowerCase()) + '|' + "
            + "(#brand == null ? '' : #brand.trim().toLowerCase()) + '|' + "
            + "(#sort == null ? '' : #sort.trim().toLowerCase()) + '|' + "
            + "(#featured == null ? '' : #featured)"
    )
    public List<ProductResponse> listProducts(
        String query,
        String category,
        String brand,
        String sort,
        Boolean featured
    ) {
        Specification<Product> spec = ProductSpecifications.withFilters(query, category, brand, featured);
        Sort dbSort = resolveSort(sort);

        return new ArrayList<>(
            productRepository.findAll(spec, dbSort)
                .stream()
                .map(productMapper::toResponse)
                .toList()
        );
    }

    @Transactional(readOnly = true)
    @Cacheable(
        cacheNames = CacheNames.PRODUCTS_LIST,
        key = "'paged|' + (#query == null ? '' : #query.trim().toLowerCase()) + '|' + "
            + "(#category == null ? '' : #category.trim().toLowerCase()) + '|' + "
            + "(#brand == null ? '' : #brand.trim().toLowerCase()) + '|' + "
            + "(#sort == null ? '' : #sort.trim().toLowerCase()) + '|' + "
            + "(#featured == null ? '' : #featured) + '|' + #page + '|' + #size"
    )
    public PageResponse<ProductResponse> listProductsPaged(
        String query,
        String category,
        String brand,
        String sort,
        Boolean featured,
        int page,
        int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), MAX_PAGE_SIZE);
        Specification<Product> spec = ProductSpecifications.withFilters(query, category, brand, featured);
        Pageable pageable = PageRequest.of(safePage, safeSize, resolveSort(sort));

        Page<ProductResponse> resultPage = productRepository.findAll(spec, pageable)
            .map(productMapper::toResponse);
        return PageResponse.from(resultPage);
    }

    @Transactional(readOnly = true)
    @Cacheable(
        cacheNames = CacheNames.PRODUCT_DETAIL,
        key = "#idOrSlug == null ? '' : #idOrSlug.trim().toLowerCase()"
    )
    public ProductResponse getByIdOrSlug(String idOrSlug) {
        Product product;
        if (idOrSlug != null && idOrSlug.matches("\\d+")) {
            Long id = Long.parseLong(idOrSlug);
            product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm #" + id));
        } else {
            product = productRepository.findBySlug(idOrSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm: " + idOrSlug));
        }
        return productMapper.toResponse(product);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(cacheNames = CacheNames.PRODUCTS_LIST, allEntries = true),
        @CacheEvict(cacheNames = CacheNames.PRODUCT_DETAIL, allEntries = true)
    })
    public ProductResponse create(ProductUpsertRequest req) {
        String slug = buildSlug(req.slug(), req.name());
        if (productRepository.existsBySlug(slug)) {
            throw new ConflictException("Slug sản phẩm đã tồn tại: " + slug);
        }
        Product product = new Product();
        productMapper.updateEntity(req, slug, product);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(cacheNames = CacheNames.PRODUCTS_LIST, allEntries = true),
        @CacheEvict(cacheNames = CacheNames.PRODUCT_DETAIL, allEntries = true)
    })
    public ProductResponse update(Long id, ProductUpsertRequest req) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm #" + id));
        String slug = buildSlug(req.slug(), req.name());
        if (!slug.equals(product.getSlug()) && productRepository.existsBySlug(slug)) {
            throw new ConflictException("Slug sản phẩm đã tồn tại: " + slug);
        }
        productMapper.updateEntity(req, slug, product);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(cacheNames = CacheNames.PRODUCTS_LIST, allEntries = true),
        @CacheEvict(cacheNames = CacheNames.PRODUCT_DETAIL, allEntries = true)
    })
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm #" + id);
        }
        productRepository.deleteById(id);
    }

    private Sort resolveSort(String sort) {
        if ("price-asc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.asc("price"), Sort.Order.asc("id"));
        }
        if ("price-desc".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("price"), Sort.Order.asc("id"));
        }
        if ("newest".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Order.desc("id"));
        }
        return Sort.by(
            Sort.Order.desc("featured"),
            Sort.Order.desc("reviewCount"),
            Sort.Order.asc("id")
        );
    }

    private String buildSlug(String rawSlug, String fallbackName) {
        String source = (rawSlug != null && !rawSlug.isBlank()) ? rawSlug : fallbackName;
        return source.trim()
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
    }
}
