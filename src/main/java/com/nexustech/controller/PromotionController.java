package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestApprovePromotionDTO;
import com.nexustech.dto.request.RequestCreatePromotionDTO;
import com.nexustech.dto.request.RequestUpdatePromotionDTO;
import com.nexustech.dto.response.ResponsePromotionDTO;
import com.nexustech.enums.PromotionStatusEnum;
import com.nexustech.service.PromotionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    @PostMapping
    public ResponseEntity<ResponsePromotionDTO> createPromotion(
            @Valid @RequestBody RequestCreatePromotionDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(promotionService.createPromotion(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponsePromotionDTO>> getAllPromotions() {
        return ResponseEntity.ok(promotionService.getAllPromotions());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponsePromotionDTO>> getPromotionsByStatus(
            @RequestParam PromotionStatusEnum status) {
        return ResponseEntity.ok(promotionService.getPromotionsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePromotionDTO> getPromotionById(@PathVariable Long id) {
        return ResponseEntity.ok(promotionService.getPromotionById(id));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<ResponsePromotionDTO> getPromotionByCode(@PathVariable String code) {
        return ResponseEntity.ok(promotionService.getPromotionByCode(code));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponsePromotionDTO> updatePromotion(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdatePromotionDTO request) {
        return ResponseEntity.ok(promotionService.updatePromotion(id, request));
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<ResponsePromotionDTO> submitPromotion(@PathVariable Long id) {
        return ResponseEntity.ok(promotionService.submitPromotion(id));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ResponsePromotionDTO> approvePromotion(
            @PathVariable Long id,
            @Valid @RequestBody RequestApprovePromotionDTO request) {
        return ResponseEntity.ok(promotionService.approvePromotion(id, request));
    }

    @PatchMapping("/{id}/expire")
    public ResponseEntity<ResponsePromotionDTO> expirePromotion(@PathVariable Long id) {
        return ResponseEntity.ok(promotionService.expirePromotion(id));
    }
}
