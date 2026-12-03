package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestApprovePurchaseOrderDTO;
import com.nexustech.dto.request.RequestCreatePurchaseOrderDTO;
import com.nexustech.dto.request.RequestRejectPurchaseOrderDTO;
import com.nexustech.dto.request.RequestUpdatePurchaseOrderDTO;
import com.nexustech.dto.response.ResponsePurchaseOrderDTO;
import com.nexustech.enums.PurchaseOrderStatusEnum;
import com.nexustech.service.PurchaseOrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/purchase-orders")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @PostMapping
    public ResponseEntity<ResponsePurchaseOrderDTO> createPurchaseOrder(
            @Valid @RequestBody RequestCreatePurchaseOrderDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(purchaseOrderService.createPurchaseOrder(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponsePurchaseOrderDTO>> getAllPurchaseOrders() {
        return ResponseEntity.ok(purchaseOrderService.getAllPurchaseOrders());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponsePurchaseOrderDTO>> getPurchaseOrdersByStatus(
            @RequestParam PurchaseOrderStatusEnum status) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrdersByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePurchaseOrderDTO> getPurchaseOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrderById(id));
    }

    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<List<ResponsePurchaseOrderDTO>> getPurchaseOrdersBySupplierId(
            @PathVariable Long supplierId) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrdersBySupplierId(supplierId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponsePurchaseOrderDTO> updatePurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdatePurchaseOrderDTO request) {
        return ResponseEntity.ok(purchaseOrderService.updatePurchaseOrder(id, request));
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<ResponsePurchaseOrderDTO> submitPurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.submitPurchaseOrder(id));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ResponsePurchaseOrderDTO> approvePurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody RequestApprovePurchaseOrderDTO request) {
        return ResponseEntity.ok(purchaseOrderService.approvePurchaseOrder(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ResponsePurchaseOrderDTO> rejectPurchaseOrder(
            @PathVariable Long id,
            @Valid @RequestBody RequestRejectPurchaseOrderDTO request) {
        return ResponseEntity.ok(purchaseOrderService.rejectPurchaseOrder(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePurchaseOrder(@PathVariable Long id) {
        purchaseOrderService.deletePurchaseOrder(id);
        return ResponseEntity.noContent().build();
    }
}
