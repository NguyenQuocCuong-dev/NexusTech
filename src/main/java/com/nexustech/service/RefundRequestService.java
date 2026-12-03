package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestApproveRefundRequestDTO;
import com.nexustech.dto.request.RequestCreateRefundRequestDTO;
import com.nexustech.dto.request.RequestExecuteRefundRequestDTO;
import com.nexustech.dto.response.ResponseRefundRequestDTO;
import com.nexustech.enums.PaymentStatusEnum;
import com.nexustech.enums.RefundRequestStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.RefundRequestMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Payment;
import com.nexustech.model.RefundRequest;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.PaymentRepository;
import com.nexustech.repository.RefundRequestRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RefundRequestService {

    private final RefundRequestRepository refundRequestRepository;
    private final PaymentRepository paymentRepository;
    private final AccountRepository accountRepository;
    private final RefundRequestMapper refundRequestMapper;

    @Transactional
    public ResponseRefundRequestDTO createRefundRequest(RequestCreateRefundRequestDTO request) {
        Payment payment = paymentRepository.findById(request.paymentId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Payment not found with id: " + request.paymentId()));

        Account requester = accountRepository.findById(request.requestedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Requesting account not found with id: " + request.requestedByAccountId()));

        RefundRequest refundRequest = RefundRequest.builder()
                .payment(payment)
                .requestedByAccount(requester)
                .reason(request.reason())
                .amount(request.amount())
                .status(RefundRequestStatusEnum.PENDING)
                .build();

        RefundRequest saved = refundRequestRepository.save(refundRequest);
        return refundRequestMapper.toResponseRefundRequestDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseRefundRequestDTO> getAllRefundRequests() {
        return refundRequestRepository.findAll()
                .stream()
                .map(refundRequestMapper::toResponseRefundRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseRefundRequestDTO getRefundRequestById(Long id) {
        return refundRequestRepository.findById(id)
                .map(refundRequestMapper::toResponseRefundRequestDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Refund request not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseRefundRequestDTO> getRefundRequestsByPaymentId(Long paymentId) {
        if (!paymentRepository.existsById(paymentId)) {
            throw new ResourceNotFoundException("Payment not found with id: " + paymentId);
        }
        return refundRequestRepository.findByPaymentId(paymentId)
                .stream()
                .map(refundRequestMapper::toResponseRefundRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseRefundRequestDTO> getRefundRequestsByStatus(RefundRequestStatusEnum status) {
        return refundRequestRepository.findByStatus(status)
                .stream()
                .map(refundRequestMapper::toResponseRefundRequestDTO)
                .toList();
    }

    @Transactional
    public ResponseRefundRequestDTO approveRefundRequest(Long id, RequestApproveRefundRequestDTO request) {
        RefundRequest existing = refundRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Refund request not found with id: " + id));

        if (existing.getStatus() != RefundRequestStatusEnum.PENDING) {
            throw new IllegalArgumentException(
                    "Only PENDING refund requests can be approved. Current status: " + existing.getStatus());
        }

        if (existing.getRequestedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The requester cannot self-approve a refund request.");
        }

        Account approver = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Approving account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(approver);
        existing.setStatus(RefundRequestStatusEnum.APPROVED);
        existing.setApprovedAt(LocalDateTime.now());

        RefundRequest saved = refundRequestRepository.save(existing);
        return refundRequestMapper.toResponseRefundRequestDTO(saved);
    }

    @Transactional
    public ResponseRefundRequestDTO rejectRefundRequest(Long id, RequestApproveRefundRequestDTO request) {
        RefundRequest existing = refundRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Refund request not found with id: " + id));

        if (existing.getStatus() != RefundRequestStatusEnum.PENDING) {
            throw new IllegalArgumentException(
                    "Only PENDING refund requests can be rejected. Current status: " + existing.getStatus());
        }

        if (existing.getRequestedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The requester cannot reject their own refund request.");
        }

        Account reviewer = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reviewing account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(reviewer);
        existing.setStatus(RefundRequestStatusEnum.REJECTED);

        RefundRequest saved = refundRequestRepository.save(existing);
        return refundRequestMapper.toResponseRefundRequestDTO(saved);
    }

    @Transactional
    public ResponseRefundRequestDTO executeRefundRequest(Long id, RequestExecuteRefundRequestDTO request) {
        RefundRequest existing = refundRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Refund request not found with id: " + id));

        if (existing.getStatus() != RefundRequestStatusEnum.APPROVED) {
            throw new IllegalArgumentException(
                    "Only APPROVED refund requests can be executed. Current status: " + existing.getStatus());
        }

        Account executor = accountRepository.findById(request.executedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Executing account not found with id: " + request.executedByAccountId()));

        existing.setExecutedByAccount(executor);
        existing.setStatus(RefundRequestStatusEnum.EXECUTED);
        existing.setExecutedAt(LocalDateTime.now());

        Payment payment = existing.getPayment();
        payment.setStatus(PaymentStatusEnum.REFUNDED);
        paymentRepository.save(payment);

        RefundRequest saved = refundRequestRepository.save(existing);
        return refundRequestMapper.toResponseRefundRequestDTO(saved);
    }
}
