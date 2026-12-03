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

import com.nexustech.dto.request.RequestApproveRefundRequestDTO;
import com.nexustech.dto.request.RequestCreateRefundRequestDTO;
import com.nexustech.dto.request.RequestExecuteRefundRequestDTO;
import com.nexustech.dto.response.ResponseRefundRequestDTO;
import com.nexustech.enums.RefundRequestStatusEnum;
import com.nexustech.service.RefundRequestService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/refund-requests")
@RequiredArgsConstructor
public class RefundRequestController {

    private final RefundRequestService refundRequestService;

    @PostMapping
    public ResponseEntity<ResponseRefundRequestDTO> createRefundRequest(
            @Valid @RequestBody RequestCreateRefundRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(refundRequestService.createRefundRequest(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseRefundRequestDTO>> getAllRefundRequests() {
        return ResponseEntity.ok(refundRequestService.getAllRefundRequests());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseRefundRequestDTO>> getRefundRequestsByStatus(
            @RequestParam RefundRequestStatusEnum status) {
        return ResponseEntity.ok(refundRequestService.getRefundRequestsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseRefundRequestDTO> getRefundRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(refundRequestService.getRefundRequestById(id));
    }

    @GetMapping("/payment/{paymentId}")
    public ResponseEntity<List<ResponseRefundRequestDTO>> getRefundRequestsByPaymentId(
            @PathVariable Long paymentId) {
        return ResponseEntity.ok(refundRequestService.getRefundRequestsByPaymentId(paymentId));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ResponseRefundRequestDTO> approveRefundRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestApproveRefundRequestDTO request) {
        return ResponseEntity.ok(refundRequestService.approveRefundRequest(id, request));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ResponseRefundRequestDTO> rejectRefundRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestApproveRefundRequestDTO request) {
        return ResponseEntity.ok(refundRequestService.rejectRefundRequest(id, request));
    }

    @PatchMapping("/{id}/execute")
    public ResponseEntity<ResponseRefundRequestDTO> executeRefundRequest(
            @PathVariable Long id,
            @Valid @RequestBody RequestExecuteRefundRequestDTO request) {
        return ResponseEntity.ok(refundRequestService.executeRefundRequest(id, request));
    }
}
