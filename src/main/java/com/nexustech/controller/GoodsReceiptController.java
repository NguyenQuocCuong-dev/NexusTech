package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestConfirmGoodsReceiptDTO;
import com.nexustech.dto.request.RequestCreateGoodsReceiptDTO;
import com.nexustech.dto.response.ResponseGoodsReceiptDTO;
import com.nexustech.enums.GoodsReceiptStatusEnum;
import com.nexustech.service.GoodsReceiptService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/goods-receipts")
@RequiredArgsConstructor
public class GoodsReceiptController {

    private final GoodsReceiptService goodsReceiptService;

    @PostMapping
    public ResponseEntity<ResponseGoodsReceiptDTO> createGoodsReceipt(
            @Valid @RequestBody RequestCreateGoodsReceiptDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(goodsReceiptService.createGoodsReceipt(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseGoodsReceiptDTO>> getAllGoodsReceipts() {
        return ResponseEntity.ok(goodsReceiptService.getAllGoodsReceipts());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseGoodsReceiptDTO>> getGoodsReceiptsByStatus(
            @RequestParam GoodsReceiptStatusEnum status) {
        return ResponseEntity.ok(goodsReceiptService.getGoodsReceiptsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseGoodsReceiptDTO> getGoodsReceiptById(@PathVariable Long id) {
        return ResponseEntity.ok(goodsReceiptService.getGoodsReceiptById(id));
    }

    @GetMapping("/store/{storeId}")
    public ResponseEntity<List<ResponseGoodsReceiptDTO>> getGoodsReceiptsByStoreId(@PathVariable Long storeId) {
        return ResponseEntity.ok(goodsReceiptService.getGoodsReceiptsByStoreId(storeId));
    }

    @GetMapping("/purchase-order/{purchaseOrderId}")
    public ResponseEntity<List<ResponseGoodsReceiptDTO>> getGoodsReceiptsByPurchaseOrderId(
            @PathVariable Long purchaseOrderId) {
        return ResponseEntity.ok(goodsReceiptService.getGoodsReceiptsByPurchaseOrderId(purchaseOrderId));
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<ResponseGoodsReceiptDTO> confirmGoodsReceipt(
            @PathVariable Long id,
            @Valid @RequestBody RequestConfirmGoodsReceiptDTO request) {
        return ResponseEntity.ok(goodsReceiptService.confirmGoodsReceipt(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoodsReceipt(@PathVariable Long id) {
        goodsReceiptService.deleteGoodsReceipt(id);
        return ResponseEntity.noContent().build();
    }
}
