package NexusTech.product;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.common.ApiResponse;
import NexusTech.common.PageResponse;
import NexusTech.product.dto.ProductResponse;
import NexusTech.product.dto.ProductUpsertRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> listProducts(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String brand,
        @RequestParam(required = false) String sort,
        @RequestParam(required = false) Boolean featured
    ) {
        List<ProductResponse> products = productService.listProducts(q, category, brand, sort, featured);
        return ResponseEntity.ok(ApiResponse.ok(products));
    }

    @GetMapping("/products/paged")
    public ResponseEntity<ApiResponse<PageResponse<ProductResponse>>> listProductsPaged(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String brand,
        @RequestParam(required = false) String sort,
        @RequestParam(required = false) Boolean featured,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        PageResponse<ProductResponse> result = productService.listProductsPaged(
            q, category, brand, sort, featured, page, size
        );
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/products/{idOrSlug}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProduct(@PathVariable String idOrSlug) {
        ProductResponse product = productService.getByIdOrSlug(idOrSlug);
        return ResponseEntity.ok(ApiResponse.ok(product));
    }

    @PostMapping("/admin/products")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(
        @Valid @RequestBody ProductUpsertRequest request
    ) {
        ProductResponse created = productService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Tạo sản phẩm thành công", created));
    }

    @PutMapping("/admin/products/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(
        @PathVariable Long id,
        @Valid @RequestBody ProductUpsertRequest request
    ) {
        ProductResponse updated = productService.update(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật sản phẩm thành công", updated));
    }

    @DeleteMapping("/admin/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.ok(ApiResponse.okMessage("Xóa sản phẩm thành công"));
    }
}
