package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestApproveReturnRequestDTO;
import com.nexustech.dto.request.RequestCreateReturnRequestDTO;
import com.nexustech.dto.request.RequestProcessReturnRequestDTO;
import com.nexustech.dto.response.ResponseReturnRequestDTO;
import com.nexustech.enums.ReturnRequestStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.ReturnRequestMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;
import com.nexustech.model.OrderItem;
import com.nexustech.model.ReturnRequest;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.CustomerRepository;
import com.nexustech.repository.OrderItemRepository;
import com.nexustech.repository.ReturnRequestRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReturnRequestService {

    private final ReturnRequestRepository returnRequestRepository;
    private final OrderItemRepository orderItemRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final ReturnRequestMapper returnRequestMapper;

    @Transactional
    public ResponseReturnRequestDTO createReturnRequest(RequestCreateReturnRequestDTO request) {
        OrderItem orderItem = orderItemRepository.findById(request.orderItemId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order item not found with id: " + request.orderItemId()));

        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + request.customerId()));

        ReturnRequest returnRequest = ReturnRequest.builder()
                .orderItem(orderItem)
                .customer(customer)
                .reason(request.reason())
                .status(ReturnRequestStatusEnum.SUBMITTED)
                .build();

        ReturnRequest saved = returnRequestRepository.save(returnRequest);
        return returnRequestMapper.toResponseReturnRequestDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseReturnRequestDTO> getAllReturnRequests() {
        return returnRequestRepository.findAll()
                .stream()
                .map(returnRequestMapper::toResponseReturnRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseReturnRequestDTO getReturnRequestById(Long id) {
        return returnRequestRepository.findById(id)
                .map(returnRequestMapper::toResponseReturnRequestDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseReturnRequestDTO> getReturnRequestsByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return returnRequestRepository.findByCustomerId(customerId)
                .stream()
                .map(returnRequestMapper::toResponseReturnRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseReturnRequestDTO> getReturnRequestsByStatus(ReturnRequestStatusEnum status) {
        return returnRequestRepository.findByStatus(status)
                .stream()
                .map(returnRequestMapper::toResponseReturnRequestDTO)
                .toList();
    }

    @Transactional
    public ResponseReturnRequestDTO approveReturnRequest(Long id, RequestApproveReturnRequestDTO request) {
        ReturnRequest existing = returnRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found with id: " + id));

        if (existing.getStatus() != ReturnRequestStatusEnum.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Only SUBMITTED return requests can be approved. Current status: " + existing.getStatus());
        }

        if (existing.getCustomer().getAccount() != null
                && existing.getCustomer().getAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The requesting customer cannot self-approve a return request.");
        }

        Account approver = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Approving account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(approver);
        existing.setStatus(ReturnRequestStatusEnum.APPROVED);
        existing.setApprovedAt(LocalDateTime.now());

        ReturnRequest saved = returnRequestRepository.save(existing);
        return returnRequestMapper.toResponseReturnRequestDTO(saved);
    }

    @Transactional
    public ResponseReturnRequestDTO rejectReturnRequest(Long id, RequestApproveReturnRequestDTO request) {
        ReturnRequest existing = returnRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found with id: " + id));

        if (existing.getStatus() != ReturnRequestStatusEnum.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Only SUBMITTED return requests can be rejected. Current status: " + existing.getStatus());
        }

        Account reviewer = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reviewing account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(reviewer);
        existing.setStatus(ReturnRequestStatusEnum.REJECTED);

        ReturnRequest saved = returnRequestRepository.save(existing);
        return returnRequestMapper.toResponseReturnRequestDTO(saved);
    }

    @Transactional
    public ResponseReturnRequestDTO processReturnRequest(Long id, RequestProcessReturnRequestDTO request) {
        ReturnRequest existing = returnRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found with id: " + id));

        if (existing.getStatus() != ReturnRequestStatusEnum.APPROVED) {
            throw new IllegalArgumentException(
                    "Only APPROVED return requests can be processed. Current status: " + existing.getStatus());
        }

        Account processor = accountRepository.findById(request.processedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Processing account not found with id: " + request.processedByAccountId()));

        existing.setProcessedByAccount(processor);
        existing.setStatus(ReturnRequestStatusEnum.PROCESSED);
        existing.setProcessedAt(LocalDateTime.now());

        ReturnRequest saved = returnRequestRepository.save(existing);
        return returnRequestMapper.toResponseReturnRequestDTO(saved);
    }
}
