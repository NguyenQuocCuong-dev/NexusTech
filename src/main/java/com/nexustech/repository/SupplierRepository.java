package com.nexustech.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.SupplierStatusEnum;
import com.nexustech.model.Supplier;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    Optional<Supplier> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Supplier> findByStatus(SupplierStatusEnum status);

    List<Supplier> findByNameContainingIgnoreCase(String keyword);
}
