package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateWarrantyRequestDTO;
import com.nexustech.dto.request.RequestUpdateWarrantyRequestDTO;
import com.nexustech.dto.response.ResponseWarrantyRequestDTO;
import com.nexustech.enums.WarrantyRequestStatusEnum;
import com.nexustech.service.WarrantyRequestService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/warranty-requests")
@RequiredArgsConstructor
public class WarrantyRequestController {

    private final WarrantyRequestService warrantyRequestService;

    @PostMapping
    public ResponseEntity<ResponseWarrantyRequestDTO> createWarrantyRequest(
            @Valid @RequestBody RequestCreateWarrantyRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(warrantyRequestService.createWarrantyRequest(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseWarrantyRequestDTO>> getAllWarrantyRequests() {
        return ResponseEntity.ok(warrantyRequestService.getAllWarrantyRequests());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseWarrantyRequestDTO>> getWarrantyRequestsByStatus(
            @RequestParam WarrantyRequestStatusEnum status) {
        return ResponseEntity.ok(warrantyRequestService.getWarrantyRequestsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseWarrantyRequestDTO> getWarrantyRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(warrantyRequestService.getWarrantyRequestById(id));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<ResponseWarrantyRequestDTO>> getWarrantyRequestsByCustomerId(
            @PathVariable Long customerId) {
        return ResponseEntity.ok(warrantyRequestService.getWarrantyRequestsByCustomerId(customerId));
    }

    @GetMapping("/assigned/{assignedToAccountId}")
    public ResponseEntity<List<ResponseWarrantyRequestDTO>> getWarrantyRequestsByAssignedToAccountId(
            @PathVariable Long assignedToAccountId) {
        return ResponseEntity.ok(warrantyRequestService.getWarrantyRequestsByAssignedToAccountId(assignedToAccountId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseWarrantyRequestDTO> updateWarrantyRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateWarrantyRequestDTO request) {
        return ResponseEntity.ok(warrantyRequestService.updateWarrantyRequest(id, request));
    }
}
