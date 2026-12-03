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

import com.nexustech.dto.request.RequestApprovePriceListDTO;
import com.nexustech.dto.request.RequestCreatePriceListDTO;
import com.nexustech.dto.request.RequestUpdatePriceListDTO;
import com.nexustech.dto.response.ResponsePriceListDTO;
import com.nexustech.enums.PriceListStatusEnum;
import com.nexustech.service.PriceListService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/price-lists")
@RequiredArgsConstructor
public class PriceListController {

    private final PriceListService priceListService;

    @PostMapping
    public ResponseEntity<ResponsePriceListDTO> createPriceList(
            @Valid @RequestBody RequestCreatePriceListDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(priceListService.createPriceList(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponsePriceListDTO>> getAllPriceLists() {
        return ResponseEntity.ok(priceListService.getAllPriceLists());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponsePriceListDTO>> getPriceListsByStatus(
            @RequestParam PriceListStatusEnum status) {
        return ResponseEntity.ok(priceListService.getPriceListsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePriceListDTO> getPriceListById(@PathVariable Long id) {
        return ResponseEntity.ok(priceListService.getPriceListById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponsePriceListDTO> updatePriceList(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdatePriceListDTO request) {
        return ResponseEntity.ok(priceListService.updatePriceList(id, request));
    }

    @PatchMapping("/{id}/submit")
    public ResponseEntity<ResponsePriceListDTO> submitPriceList(@PathVariable Long id) {
        return ResponseEntity.ok(priceListService.submitPriceList(id));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ResponsePriceListDTO> approvePriceList(
            @PathVariable Long id,
            @Valid @RequestBody RequestApprovePriceListDTO request) {
        return ResponseEntity.ok(priceListService.approvePriceList(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ResponsePriceListDTO> rejectPriceList(
            @PathVariable Long id,
            @Valid @RequestBody RequestApprovePriceListDTO request) {
        return ResponseEntity.ok(priceListService.rejectPriceList(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePriceList(@PathVariable Long id) {
        priceListService.deletePriceList(id);
        return ResponseEntity.noContent().build();
    }
}
