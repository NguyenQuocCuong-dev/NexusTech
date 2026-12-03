package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.StoreTypeEnum;
import com.nexustech.model.Store;

public interface StoreRepository extends JpaRepository<Store, Long> {

    List<Store> findByType(StoreTypeEnum type);

    List<Store> findByNameContainingIgnoreCase(String keyword);

    boolean existsByNameIgnoreCase(String name);
}
