package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestApprovePromotionDTO;
import com.nexustech.dto.request.RequestCreatePromotionDTO;
import com.nexustech.dto.request.RequestUpdatePromotionDTO;
import com.nexustech.dto.response.ResponsePromotionDTO;
import com.nexustech.enums.PromotionStatusEnum;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PromotionMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Promotion;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.PromotionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepository;
    private final AccountRepository accountRepository;
    private final PromotionMapper promotionMapper;

    @Transactional
    public ResponsePromotionDTO createPromotion(RequestCreatePromotionDTO request) {
        if (request.code() != null && !request.code().isBlank()
                && promotionRepository.existsByCodeIgnoreCase(request.code())) {
            throw new ResourceAlreadyExistsException("Promotion already exists with code: " + request.code());
        }

        Promotion promotion = promotionMapper.toPromotion(request);
        if (request.createdByAccountId() != null) {
            Account creator = accountRepository.findById(request.createdByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Creator account not found with id: " + request.createdByAccountId()));
            promotion.setCreatedByAccount(creator);
        }
        promotion.setStatus(PromotionStatusEnum.DRAFT);

        Promotion saved = promotionRepository.save(promotion);
        return promotionMapper.toResponsePromotionDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePromotionDTO> getAllPromotions() {
        return promotionRepository.findAll()
                .stream()
                .map(promotionMapper::toResponsePromotionDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponsePromotionDTO getPromotionById(Long id) {
        return promotionRepository.findById(id)
                .map(promotionMapper::toResponsePromotionDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public ResponsePromotionDTO getPromotionByCode(String code) {
        return promotionRepository.findByCodeIgnoreCase(code)
                .map(promotionMapper::toResponsePromotionDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with code: " + code));
    }

    @Transactional(readOnly = true)
    public List<ResponsePromotionDTO> getPromotionsByStatus(PromotionStatusEnum status) {
        return promotionRepository.findByStatus(status)
                .stream()
                .map(promotionMapper::toResponsePromotionDTO)
                .toList();
    }

    @Transactional
    public ResponsePromotionDTO updatePromotion(Long id, RequestUpdatePromotionDTO request) {
        Promotion existing = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));

        if (existing.getStatus() == PromotionStatusEnum.ACTIVE || existing.getStatus() == PromotionStatusEnum.EXPIRED) {
            throw new IllegalArgumentException(
                    "Cannot update a promotion with status: " + existing.getStatus());
        }

        if (request.code() != null && !request.code().isBlank()) {
            promotionRepository.findByCodeIgnoreCase(request.code())
                    .filter(other -> !other.getId().equals(id))
                    .ifPresent(other -> {
                        throw new ResourceAlreadyExistsException(
                                "Promotion already exists with code: " + request.code());
                    });
        }

        promotionMapper.updatePromotion(existing, request);
        Promotion updated = promotionRepository.save(existing);
        return promotionMapper.toResponsePromotionDTO(updated);
    }

    @Transactional
    public ResponsePromotionDTO submitPromotion(Long id) {
        Promotion existing = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));

        if (existing.getStatus() != PromotionStatusEnum.DRAFT) {
            throw new IllegalArgumentException(
                    "Only DRAFT promotions can be submitted. Current status: " + existing.getStatus());
        }

        existing.setStatus(PromotionStatusEnum.PENDING);
        Promotion saved = promotionRepository.save(existing);
        return promotionMapper.toResponsePromotionDTO(saved);
    }

    @Transactional
    public ResponsePromotionDTO approvePromotion(Long id, RequestApprovePromotionDTO request) {
        Promotion existing = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));

        if (existing.getStatus() != PromotionStatusEnum.PENDING && existing.getStatus() != PromotionStatusEnum.DRAFT) {
            throw new IllegalArgumentException(
                    "Only DRAFT or PENDING promotions can be approved. Current status: " + existing.getStatus());
        }

        if (existing.getCreatedByAccount() != null
                && existing.getCreatedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The creator cannot self-approve a promotion.");
        }

        Account approver = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Approving account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(approver);
        existing.setStatus(PromotionStatusEnum.ACTIVE);
        existing.setApprovedAt(LocalDateTime.now());

        Promotion saved = promotionRepository.save(existing);
        return promotionMapper.toResponsePromotionDTO(saved);
    }

    @Transactional
    public ResponsePromotionDTO expirePromotion(Long id) {
        Promotion existing = promotionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Promotion not found with id: " + id));

        existing.setStatus(PromotionStatusEnum.EXPIRED);
        Promotion saved = promotionRepository.save(existing);
        return promotionMapper.toResponsePromotionDTO(saved);
    }
}
