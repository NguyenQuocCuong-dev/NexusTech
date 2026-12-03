package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreatePurchaseOrderItemDTO;
import com.nexustech.dto.request.RequestUpdatePurchaseOrderItemDTO;
import com.nexustech.dto.response.ResponsePurchaseOrderItemDTO;
import com.nexustech.service.PurchaseOrderItemService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/purchase-order-items")
@RequiredArgsConstructor
public class PurchaseOrderItemController {

    private final PurchaseOrderItemService purchaseOrderItemService;

    @PostMapping
    public ResponseEntity<ResponsePurchaseOrderItemDTO> createPurchaseOrderItem(
            @Valid @RequestBody RequestCreatePurchaseOrderItemDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(purchaseOrderItemService.createPurchaseOrderItem(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePurchaseOrderItemDTO> getPurchaseOrderItemById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderItemService.getPurchaseOrderItemById(id));
    }

    @GetMapping("/purchase-order/{purchaseOrderId}")
    public ResponseEntity<List<ResponsePurchaseOrderItemDTO>> getItemsByPurchaseOrderId(
            @PathVariable Long purchaseOrderId) {
        return ResponseEntity.ok(purchaseOrderItemService.getItemsByPurchaseOrderId(purchaseOrderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponsePurchaseOrderItemDTO> updatePurchaseOrderItem(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdatePurchaseOrderItemDTO request) {
        return ResponseEntity.ok(purchaseOrderItemService.updatePurchaseOrderItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePurchaseOrderItem(@PathVariable Long id) {
        purchaseOrderItemService.deletePurchaseOrderItem(id);
        return ResponseEntity.noContent().build();
    }
}
