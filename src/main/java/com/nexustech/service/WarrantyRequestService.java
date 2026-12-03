package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateWarrantyRequestDTO;
import com.nexustech.dto.request.RequestUpdateWarrantyRequestDTO;
import com.nexustech.dto.response.ResponseWarrantyRequestDTO;
import com.nexustech.enums.WarrantyRequestStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.WarrantyRequestMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;
import com.nexustech.model.OrderItem;
import com.nexustech.model.ProductVariant;
import com.nexustech.model.WarrantyRequest;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.CustomerRepository;
import com.nexustech.repository.OrderItemRepository;
import com.nexustech.repository.ProductVariantRepository;
import com.nexustech.repository.WarrantyRequestRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class WarrantyRequestService {

    private final WarrantyRequestRepository warrantyRequestRepository;
    private final CustomerRepository customerRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final AccountRepository accountRepository;
    private final WarrantyRequestMapper warrantyRequestMapper;

    @Transactional
    public ResponseWarrantyRequestDTO createWarrantyRequest(RequestCreateWarrantyRequestDTO request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + request.customerId()));

        OrderItem orderItem = null;
        if (request.orderItemId() != null) {
            orderItem = orderItemRepository.findById(request.orderItemId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Order item not found with id: " + request.orderItemId()));
        }

        ProductVariant variant = null;
        if (request.productVariantId() != null) {
            variant = productVariantRepository.findById(request.productVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Product variant not found with id: " + request.productVariantId()));
        } else if (orderItem != null) {
            variant = orderItem.getProductVariant();
        }

        Account intakeBy = null;
        if (request.intakeByAccountId() != null) {
            intakeBy = accountRepository.findById(request.intakeByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Intake account not found with id: " + request.intakeByAccountId()));
        }

        WarrantyRequestStatusEnum initialStatus = intakeBy != null
                ? WarrantyRequestStatusEnum.INTAKE
                : WarrantyRequestStatusEnum.SUBMITTED;

        WarrantyRequest warrantyRequest = WarrantyRequest.builder()
                .customer(customer)
                .orderItem(orderItem)
                .productVariant(variant)
                .intakeByAccount(intakeBy)
                .description(request.description())
                .status(initialStatus)
                .build();

        WarrantyRequest saved = warrantyRequestRepository.save(warrantyRequest);
        return warrantyRequestMapper.toResponseWarrantyRequestDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseWarrantyRequestDTO> getAllWarrantyRequests() {
        return warrantyRequestRepository.findAll()
                .stream()
                .map(warrantyRequestMapper::toResponseWarrantyRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseWarrantyRequestDTO getWarrantyRequestById(Long id) {
        return warrantyRequestRepository.findById(id)
                .map(warrantyRequestMapper::toResponseWarrantyRequestDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Warranty request not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseWarrantyRequestDTO> getWarrantyRequestsByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return warrantyRequestRepository.findByCustomerId(customerId)
                .stream()
                .map(warrantyRequestMapper::toResponseWarrantyRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseWarrantyRequestDTO> getWarrantyRequestsByStatus(WarrantyRequestStatusEnum status) {
        return warrantyRequestRepository.findByStatus(status)
                .stream()
                .map(warrantyRequestMapper::toResponseWarrantyRequestDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseWarrantyRequestDTO> getWarrantyRequestsByAssignedToAccountId(Long assignedToAccountId) {
        if (!accountRepository.existsById(assignedToAccountId)) {
            throw new ResourceNotFoundException("Account not found with id: " + assignedToAccountId);
        }
        return warrantyRequestRepository.findByAssignedToAccountId(assignedToAccountId)
                .stream()
                .map(warrantyRequestMapper::toResponseWarrantyRequestDTO)
                .toList();
    }

    @Transactional
    public ResponseWarrantyRequestDTO updateWarrantyRequest(Long id, RequestUpdateWarrantyRequestDTO request) {
        WarrantyRequest existing = warrantyRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warranty request not found with id: " + id));

        if (request.intakeByAccountId() != null) {
            Account intakeBy = accountRepository.findById(request.intakeByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Intake account not found with id: " + request.intakeByAccountId()));
            existing.setIntakeByAccount(intakeBy);
        }

        if (request.assignedToAccountId() != null) {
            Account assignedTo = accountRepository.findById(request.assignedToAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Assigned account not found with id: " + request.assignedToAccountId()));
            existing.setAssignedToAccount(assignedTo);
        }

        if (request.description() != null) {
            existing.setDescription(request.description());
        }

        if (request.status() != null) {
            existing.setStatus(request.status());
        }

        WarrantyRequest updated = warrantyRequestRepository.save(existing);
        return warrantyRequestMapper.toResponseWarrantyRequestDTO(updated);
    }
}
