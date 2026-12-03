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

import com.nexustech.dto.request.RequestCreateProductImageDTO;
import com.nexustech.dto.request.RequestUpdateProductImageDTO;
import com.nexustech.dto.response.ResponseProductImageDTO;
import com.nexustech.service.ProductImageService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/product-images")
@RequiredArgsConstructor
public class ProductImageController {

    private final ProductImageService productImageService;

    @PostMapping
    public ResponseEntity<ResponseProductImageDTO> createProductImage(
            @Valid @RequestBody RequestCreateProductImageDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productImageService.createProductImage(request));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ResponseProductImageDTO>> getImagesByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(productImageService.getImagesByProductId(productId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseProductImageDTO> getProductImageById(@PathVariable Long id) {
        return ResponseEntity.ok(productImageService.getProductImageById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseProductImageDTO> updateProductImage(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateProductImageDTO request) {
        return ResponseEntity.ok(productImageService.updateProductImage(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProductImage(@PathVariable Long id) {
        productImageService.deleteProductImage(id);
        return ResponseEntity.noContent().build();
    }
}
