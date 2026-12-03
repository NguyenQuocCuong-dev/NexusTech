package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateCategoryDTO;
import com.nexustech.dto.request.RequestUpdateCategoryDTO;
import com.nexustech.dto.response.ResponseCategoryDTO;
import com.nexustech.enums.CategoryStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.CategoryMapper;
import com.nexustech.model.Category;
import com.nexustech.repository.CategoryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Transactional
    public ResponseCategoryDTO createCategory(RequestCreateCategoryDTO request) {
        Category newCategory = categoryMapper.toCategory(request);

        if (request.parentId() != null) {
            Category parent = categoryRepository.findById(request.parentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Parent category not found with id: " + request.parentId()));
            newCategory.setParent(parent);
        }

        if (request.status() != null) {
            newCategory.setStatus(request.status());
        }

        Category savedCategory = categoryRepository.save(newCategory);
        return categoryMapper.toResponseCategoryDTO(savedCategory);
    }

    @Transactional(readOnly = true)
    public List<ResponseCategoryDTO> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(categoryMapper::toResponseCategoryDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseCategoryDTO> getRootCategories() {
        return categoryRepository.findByParentIsNull()
                .stream()
                .map(categoryMapper::toResponseCategoryDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseCategoryDTO> getSubCategories(Long parentId) {
        if (!categoryRepository.existsById(parentId)) {
            throw new ResourceNotFoundException("Category not found with id: " + parentId);
        }
        return categoryRepository.findByParentId(parentId)
                .stream()
                .map(categoryMapper::toResponseCategoryDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseCategoryDTO getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .map(categoryMapper::toResponseCategoryDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    @Transactional
    public ResponseCategoryDTO updateCategory(Long id, RequestUpdateCategoryDTO request) {
        Category existingCategory = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        categoryMapper.updateCategory(existingCategory, request);

        if (request.parentId() != null) {
            if (request.parentId().equals(id)) {
                throw new IllegalArgumentException("Category cannot be its own parent!");
            }
            Category parent = categoryRepository.findById(request.parentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Parent category not found with id: " + request.parentId()));
            existingCategory.setParent(parent);
        } else {
            existingCategory.setParent(null);
        }

        if (request.status() != null) {
            existingCategory.setStatus(request.status());
        }

        Category updatedCategory = categoryRepository.save(existingCategory);
        return categoryMapper.toResponseCategoryDTO(updatedCategory);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category existingCategory = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        existingCategory.setStatus(CategoryStatusEnum.DELETED);
        categoryRepository.save(existingCategory);
    }
}
