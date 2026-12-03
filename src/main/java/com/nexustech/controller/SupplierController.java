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

import com.nexustech.dto.request.RequestCreateSupplierDTO;
import com.nexustech.dto.request.RequestUpdateSupplierDTO;
import com.nexustech.dto.response.ResponseSupplierDTO;
import com.nexustech.enums.SupplierStatusEnum;
import com.nexustech.service.SupplierService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierService supplierService;

    @PostMapping
    public ResponseEntity<ResponseSupplierDTO> createSupplier(@Valid @RequestBody RequestCreateSupplierDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(supplierService.createSupplier(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseSupplierDTO>> getAllSuppliers() {
        return ResponseEntity.ok(supplierService.getAllSuppliers());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseSupplierDTO>> getSuppliersByStatus(@RequestParam SupplierStatusEnum status) {
        return ResponseEntity.ok(supplierService.getSuppliersByStatus(status));
    }

    @GetMapping(params = "keyword")
    public ResponseEntity<List<ResponseSupplierDTO>> searchSuppliersByName(@RequestParam String keyword) {
        return ResponseEntity.ok(supplierService.searchSuppliersByName(keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseSupplierDTO> getSupplierById(@PathVariable Long id) {
        return ResponseEntity.ok(supplierService.getSupplierById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseSupplierDTO> updateSupplier(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateSupplierDTO request) {
        return ResponseEntity.ok(supplierService.updateSupplier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSupplier(@PathVariable Long id) {
        supplierService.deleteSupplier(id);
        return ResponseEntity.noContent().build();
    }
}
