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

import com.nexustech.dto.request.RequestCreateGoodsReceiptItemDTO;
import com.nexustech.dto.request.RequestUpdateGoodsReceiptItemDTO;
import com.nexustech.dto.response.ResponseGoodsReceiptItemDTO;
import com.nexustech.service.GoodsReceiptItemService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/goods-receipt-items")
@RequiredArgsConstructor
public class GoodsReceiptItemController {

    private final GoodsReceiptItemService goodsReceiptItemService;

    @PostMapping
    public ResponseEntity<ResponseGoodsReceiptItemDTO> createGoodsReceiptItem(
            @Valid @RequestBody RequestCreateGoodsReceiptItemDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(goodsReceiptItemService.createGoodsReceiptItem(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseGoodsReceiptItemDTO> getGoodsReceiptItemById(@PathVariable Long id) {
        return ResponseEntity.ok(goodsReceiptItemService.getGoodsReceiptItemById(id));
    }

    @GetMapping("/goods-receipt/{goodsReceiptId}")
    public ResponseEntity<List<ResponseGoodsReceiptItemDTO>> getItemsByGoodsReceiptId(
            @PathVariable Long goodsReceiptId) {
        return ResponseEntity.ok(goodsReceiptItemService.getItemsByGoodsReceiptId(goodsReceiptId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseGoodsReceiptItemDTO> updateGoodsReceiptItem(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateGoodsReceiptItemDTO request) {
        return ResponseEntity.ok(goodsReceiptItemService.updateGoodsReceiptItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoodsReceiptItem(@PathVariable Long id) {
        goodsReceiptItemService.deleteGoodsReceiptItem(id);
        return ResponseEntity.noContent().build();
    }
}
