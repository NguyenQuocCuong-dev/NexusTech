package com.nexustech.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.model.Brand;

public interface BrandRepository extends JpaRepository<Brand, Long> {

    Optional<Brand> findByName(String name);

    boolean existsByName(String name);
}
