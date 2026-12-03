package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.CategoryStatusEnum;
import com.nexustech.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByParentId(Long parentId);

    List<Category> findByParentIsNull();

    List<Category> findByStatus(CategoryStatusEnum status);

    boolean existsByName(String name);
}
