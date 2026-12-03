package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestApproveReturnRequestDTO;
import com.nexustech.dto.request.RequestCreateReturnRequestDTO;
import com.nexustech.dto.request.RequestProcessReturnRequestDTO;
import com.nexustech.dto.response.ResponseReturnRequestDTO;
import com.nexustech.enums.ReturnRequestStatusEnum;
import com.nexustech.service.ReturnRequestService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/return-requests")
@RequiredArgsConstructor
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;

    @PostMapping
    public ResponseEntity<ResponseReturnRequestDTO> createReturnRequest(
            @Valid @RequestBody RequestCreateReturnRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(returnRequestService.createReturnRequest(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseReturnRequestDTO>> getAllReturnRequests() {
        return ResponseEntity.ok(returnRequestService.getAllReturnRequests());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseReturnRequestDTO>> getReturnRequestsByStatus(
            @RequestParam ReturnRequestStatusEnum status) {
        return ResponseEntity.ok(returnRequestService.getReturnRequestsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseReturnRequestDTO> getReturnRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(returnRequestService.getReturnRequestById(id));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<ResponseReturnRequestDTO>> getReturnRequestsByCustomerId(
            @PathVariable Long customerId) {
        return ResponseEntity.ok(returnRequestService.getReturnRequestsByCustomerId(customerId));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ResponseReturnRequestDTO> approveReturnRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestApproveReturnRequestDTO request) {
        return ResponseEntity.ok(returnRequestService.approveReturnRequest(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ResponseReturnRequestDTO> rejectReturnRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestApproveReturnRequestDTO request) {
        return ResponseEntity.ok(returnRequestService.rejectReturnRequest(id, request));
    }

    @PatchMapping("/{id}/process")
    public ResponseEntity<ResponseReturnRequestDTO> processReturnRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestProcessReturnRequestDTO request) {
        return ResponseEntity.ok(returnRequestService.processReturnRequest(id, request));
    }
}
