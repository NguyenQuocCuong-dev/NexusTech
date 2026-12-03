package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateProductVariantDTO;
import com.nexustech.dto.request.RequestUpdateProductVariantDTO;
import com.nexustech.dto.response.ResponseProductVariantDTO;
import com.nexustech.enums.ProductVariantStatusEnum;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.ProductVariantMapper;
import com.nexustech.model.Product;
import com.nexustech.model.ProductVariant;
import com.nexustech.repository.ProductRepository;
import com.nexustech.repository.ProductVariantRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductVariantService {

    private final ProductVariantRepository productVariantRepository;
    private final ProductRepository productRepository;
    private final ProductVariantMapper productVariantMapper;

    @Transactional
    public ResponseProductVariantDTO createProductVariant(RequestCreateProductVariantDTO request) {
        if (request.sku() != null && !request.sku().isBlank() && productVariantRepository.existsBySku(request.sku())) {
            throw new ResourceAlreadyExistsException("Product variant already exists with SKU: " + request.sku());
        }

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.productId()));

        ProductVariant variant = productVariantMapper.toProductVariant(request);
        variant.setProduct(product);
        if (request.status() != null) {
            variant.setStatus(request.status());
        }

        ProductVariant saved = productVariantRepository.save(variant);
        return productVariantMapper.toResponseProductVariantDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseProductVariantDTO> getAllProductVariants() {
        return productVariantRepository.findAll()
                .stream()
                .map(productVariantMapper::toResponseProductVariantDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseProductVariantDTO getProductVariantById(Long id) {
        return productVariantRepository.findById(id)
                .map(productVariantMapper::toResponseProductVariantDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public ResponseProductVariantDTO getProductVariantBySku(String sku) {
        return productVariantRepository.findBySku(sku)
                .map(productVariantMapper::toResponseProductVariantDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with SKU: " + sku));
    }

    @Transactional(readOnly = true)
    public List<ResponseProductVariantDTO> getVariantsByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return productVariantRepository.findByProductId(productId)
                .stream()
                .map(productVariantMapper::toResponseProductVariantDTO)
                .toList();
    }

    @Transactional
    public ResponseProductVariantDTO updateProductVariant(Long id, RequestUpdateProductVariantDTO request) {
        ProductVariant existingVariant = productVariantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with id: " + id));

        if (request.sku() != null && !request.sku().isBlank()) {
            productVariantRepository.findBySku(request.sku())
                    .filter(other -> !other.getId().equals(id))
                    .ifPresent(other -> {
                        throw new ResourceAlreadyExistsException(
                                "Product variant already exists with SKU: " + request.sku());
                    });
        }

        productVariantMapper.updateProductVariant(existingVariant, request);
        if (request.status() != null) {
            existingVariant.setStatus(request.status());
        }

        ProductVariant updated = productVariantRepository.save(existingVariant);
        return productVariantMapper.toResponseProductVariantDTO(updated);
    }

    @Transactional
    public void deleteProductVariant(Long id) {
        ProductVariant existingVariant = productVariantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product variant not found with id: " + id));
        existingVariant.setStatus(ProductVariantStatusEnum.DELETED);
        productVariantRepository.save(existingVariant);
    }
}
