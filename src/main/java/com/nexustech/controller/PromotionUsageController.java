package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreatePromotionUsageDTO;
import com.nexustech.dto.response.ResponsePromotionUsageDTO;
import com.nexustech.service.PromotionUsageService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/promotion-usages")
@RequiredArgsConstructor
public class PromotionUsageController {

    private final PromotionUsageService promotionUsageService;

    @PostMapping
    public ResponseEntity<ResponsePromotionUsageDTO> createPromotionUsage(
            @Valid @RequestBody RequestCreatePromotionUsageDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(promotionUsageService.createPromotionUsage(request));
    }

    @GetMapping("/promotion/{promotionId}")
    public ResponseEntity<List<ResponsePromotionUsageDTO>> getUsagesByPromotionId(@PathVariable Long promotionId) {
        return ResponseEntity.ok(promotionUsageService.getUsagesByPromotionId(promotionId));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ResponsePromotionUsageDTO>> getUsagesByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(promotionUsageService.getUsagesByOrderId(orderId));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<ResponsePromotionUsageDTO>> getUsagesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(promotionUsageService.getUsagesByCustomerId(customerId));
    }
}
