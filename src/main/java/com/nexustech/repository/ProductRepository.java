package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.ProductStatusEnum;
import com.nexustech.model.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCategoryId(Long categoryId);

    List<Product> findByBrandId(Long brandId);

    List<Product> findByStatus(ProductStatusEnum status);

    List<Product> findByCreatedByAccountId(Long accountId);

    List<Product> findByNameContainingIgnoreCase(String keyword);
}
