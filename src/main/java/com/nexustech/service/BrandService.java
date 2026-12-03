package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateBrandDTO;
import com.nexustech.dto.request.RequestUpdateBrandDTO;
import com.nexustech.dto.response.ResponseBrandDTO;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.BrandMapper;
import com.nexustech.model.Brand;
import com.nexustech.repository.BrandRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BrandService {

    private final BrandRepository brandRepository;
    private final BrandMapper brandMapper;

    @Transactional
    public ResponseBrandDTO createBrand(RequestCreateBrandDTO request) {
        if (brandRepository.existsByName(request.name())) {
            throw new ResourceAlreadyExistsException("Brand '" + request.name() + "' already exists!");
        }

        Brand newBrand = brandMapper.toBrand(request);
        Brand savedBrand = brandRepository.save(newBrand);
        return brandMapper.toResponseBrandDTO(savedBrand);
    }

    @Transactional(readOnly = true)
    public List<ResponseBrandDTO> getAllBrands() {
        return brandRepository.findAll()
                .stream()
                .map(brandMapper::toResponseBrandDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseBrandDTO getBrandById(Long id) {
        return brandRepository.findById(id)
                .map(brandMapper::toResponseBrandDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
    }

    @Transactional
    public ResponseBrandDTO updateBrand(Long id, RequestUpdateBrandDTO request) {
        Brand existingBrand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));

        if (!request.name().equals(existingBrand.getName()) && brandRepository.existsByName(request.name())) {
            throw new ResourceAlreadyExistsException("Brand '" + request.name() + "' already exists!");
        }

        brandMapper.updateBrand(existingBrand, request);
        Brand updatedBrand = brandRepository.save(existingBrand);
        return brandMapper.toResponseBrandDTO(updatedBrand);
    }

    @Transactional
    public void deleteBrand(Long id) {
        Brand existingBrand = brandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + id));
        brandRepository.delete(existingBrand);
    }
}
