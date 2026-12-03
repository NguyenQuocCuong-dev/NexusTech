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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateStoreDTO;
import com.nexustech.dto.request.RequestUpdateStoreDTO;
import com.nexustech.dto.response.ResponseStoreDTO;
import com.nexustech.enums.StoreTypeEnum;
import com.nexustech.service.StoreService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/stores")
@RequiredArgsConstructor
public class StoreController {

    private final StoreService storeService;

    @PostMapping
    public ResponseEntity<ResponseStoreDTO> createStore(@Valid @RequestBody RequestCreateStoreDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(storeService.createStore(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseStoreDTO>> getAllStores() {
        return ResponseEntity.ok(storeService.getAllStores());
    }

    @GetMapping(params = "type")
    public ResponseEntity<List<ResponseStoreDTO>> getStoresByType(@RequestParam StoreTypeEnum type) {
        return ResponseEntity.ok(storeService.getStoresByType(type));
    }

    @GetMapping(params = "keyword")
    public ResponseEntity<List<ResponseStoreDTO>> searchStoresByName(@RequestParam String keyword) {
        return ResponseEntity.ok(storeService.searchStoresByName(keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseStoreDTO> getStoreById(@PathVariable Long id) {
        return ResponseEntity.ok(storeService.getStoreById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseStoreDTO> updateStore(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateStoreDTO request) {
        return ResponseEntity.ok(storeService.updateStore(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStore(@PathVariable Long id) {
        storeService.deleteStore(id);
        return ResponseEntity.noContent().build();
    }
}
