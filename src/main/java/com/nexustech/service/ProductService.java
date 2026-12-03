package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateProductDTO;
import com.nexustech.dto.request.RequestUpdateProductDTO;
import com.nexustech.dto.response.ResponseProductDTO;
import com.nexustech.enums.ProductStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.ProductMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Brand;
import com.nexustech.model.Category;
import com.nexustech.model.Product;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.BrandRepository;
import com.nexustech.repository.CategoryRepository;
import com.nexustech.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final AccountRepository accountRepository;
    private final ProductMapper productMapper;

    @Transactional
    public ResponseProductDTO createProduct(RequestCreateProductDTO request) {
        Product newProduct = productMapper.toProduct(request);

        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Category not found with id: " + request.categoryId()));
            newProduct.setCategory(category);
        }

        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Brand not found with id: " + request.brandId()));
            newProduct.setBrand(brand);
        }

        if (request.createdByAccountId() != null) {
            Account account = accountRepository.findById(request.createdByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Account not found with id: " + request.createdByAccountId()));
            newProduct.setCreatedByAccount(account);
        }

        if (request.status() != null) {
            newProduct.setStatus(request.status());
        }

        Product savedProduct = productRepository.save(newProduct);
        return productMapper.toResponseProductDTO(savedProduct);
    }

    @Transactional(readOnly = true)
    public List<ResponseProductDTO> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(productMapper::toResponseProductDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseProductDTO getProductById(Long id) {
        return productRepository.findById(id)
                .map(productMapper::toResponseProductDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseProductDTO> getProductsByCategoryId(Long categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new ResourceNotFoundException("Category not found with id: " + categoryId);
        }
        return productRepository.findByCategoryId(categoryId)
                .stream()
                .map(productMapper::toResponseProductDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseProductDTO> getProductsByBrandId(Long brandId) {
        if (!brandRepository.existsById(brandId)) {
            throw new ResourceNotFoundException("Brand not found with id: " + brandId);
        }
        return productRepository.findByBrandId(brandId)
                .stream()
                .map(productMapper::toResponseProductDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseProductDTO> searchProductsByName(String keyword) {
        return productRepository.findByNameContainingIgnoreCase(keyword)
                .stream()
                .map(productMapper::toResponseProductDTO)
                .toList();
    }

    @Transactional
    public ResponseProductDTO updateProduct(Long id, RequestUpdateProductDTO request) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        productMapper.updateProduct(existingProduct, request);

        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Category not found with id: " + request.categoryId()));
            existingProduct.setCategory(category);
        } else {
            existingProduct.setCategory(null);
        }

        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Brand not found with id: " + request.brandId()));
            existingProduct.setBrand(brand);
        } else {
            existingProduct.setBrand(null);
        }

        if (request.status() != null) {
            existingProduct.setStatus(request.status());
        }

        Product updatedProduct = productRepository.save(existingProduct);
        return productMapper.toResponseProductDTO(updatedProduct);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        existingProduct.setStatus(ProductStatusEnum.DELETED);
        productRepository.save(existingProduct);
    }
}
