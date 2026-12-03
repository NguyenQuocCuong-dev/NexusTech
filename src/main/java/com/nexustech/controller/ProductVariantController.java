package com.nexustech.controller;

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
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateProductVariantDTO;
import com.nexustech.dto.request.RequestUpdateProductVariantDTO;
import com.nexustech.dto.response.ResponseProductVariantDTO;
import com.nexustech.service.ProductVariantService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/product-variants")
@RequiredArgsConstructor
public class ProductVariantController {

    private final ProductVariantService productVariantService;

    @PostMapping
    public ResponseEntity<ResponseProductVariantDTO> createProductVariant(
            @Valid @RequestBody RequestCreateProductVariantDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productVariantService.createProductVariant(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseProductVariantDTO>> getAllProductVariants() {
        return ResponseEntity.ok(productVariantService.getAllProductVariants());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseProductVariantDTO> getProductVariantById(@PathVariable Long id) {
        return ResponseEntity.ok(productVariantService.getProductVariantById(id));
    }

    @GetMapping("/sku/{sku}")
    public ResponseEntity<ResponseProductVariantDTO> getProductVariantBySku(@PathVariable String sku) {
        return ResponseEntity.ok(productVariantService.getProductVariantBySku(sku));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ResponseProductVariantDTO>> getVariantsByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(productVariantService.getVariantsByProductId(productId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseProductVariantDTO> updateProductVariant(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateProductVariantDTO request) {
        return ResponseEntity.ok(productVariantService.updateProductVariant(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProductVariant(@PathVariable Long id) {
        productVariantService.deleteProductVariant(id);
        return ResponseEntity.noContent().build();
    }
}
