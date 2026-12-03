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

import com.nexustech.dto.request.RequestCreatePriceListItemDTO;
import com.nexustech.dto.request.RequestUpdatePriceListItemDTO;
import com.nexustech.dto.response.ResponsePriceListItemDTO;
import com.nexustech.service.PriceListItemService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/price-list-items")
@RequiredArgsConstructor
public class PriceListItemController {

    private final PriceListItemService priceListItemService;

    @PostMapping
    public ResponseEntity<ResponsePriceListItemDTO> createPriceListItem(
            @Valid @RequestBody RequestCreatePriceListItemDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(priceListItemService.createPriceListItem(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePriceListItemDTO> getPriceListItemById(@PathVariable Long id) {
        return ResponseEntity.ok(priceListItemService.getPriceListItemById(id));
    }

    @GetMapping("/price-list/{priceListId}")
    public ResponseEntity<List<ResponsePriceListItemDTO>> getItemsByPriceListId(@PathVariable Long priceListId) {
        return ResponseEntity.ok(priceListItemService.getItemsByPriceListId(priceListId));
    }

    @GetMapping("/product-variant/{productVariantId}")
    public ResponseEntity<List<ResponsePriceListItemDTO>> getItemsByProductVariantId(
            @PathVariable Long productVariantId) {
        return ResponseEntity.ok(priceListItemService.getItemsByProductVariantId(productVariantId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponsePriceListItemDTO> updatePriceListItem(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdatePriceListItemDTO request) {
        return ResponseEntity.ok(priceListItemService.updatePriceListItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePriceListItem(@PathVariable Long id) {
        priceListItemService.deletePriceListItem(id);
        return ResponseEntity.noContent().build();
    }
}
