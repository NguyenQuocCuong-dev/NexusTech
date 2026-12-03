package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestApprovePurchaseOrderDTO;
import com.nexustech.dto.request.RequestCreatePurchaseOrderDTO;
import com.nexustech.dto.request.RequestRejectPurchaseOrderDTO;
import com.nexustech.dto.request.RequestUpdatePurchaseOrderDTO;
import com.nexustech.dto.response.ResponsePurchaseOrderDTO;
import com.nexustech.enums.PurchaseOrderStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PurchaseOrderMapper;
import com.nexustech.model.Account;
import com.nexustech.model.PurchaseOrder;
import com.nexustech.model.Supplier;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.PurchaseOrderRepository;
import com.nexustech.repository.SupplierRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final AccountRepository accountRepository;
    private final PurchaseOrderMapper purchaseOrderMapper;

    @Transactional
    public ResponsePurchaseOrderDTO createPurchaseOrder(RequestCreatePurchaseOrderDTO request) {
        Supplier supplier = supplierRepository.findById(request.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + request.supplierId()));

        Account creator = accountRepository.findById(request.createdByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Creator account not found with id: " + request.createdByAccountId()));

        PurchaseOrder po = PurchaseOrder.builder()
                .supplier(supplier)
                .createdByAccount(creator)
                .status(PurchaseOrderStatusEnum.DRAFT)
                .build();

        PurchaseOrder saved = purchaseOrderRepository.save(po);
        return purchaseOrderMapper.toResponsePurchaseOrderDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePurchaseOrderDTO> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAll()
                .stream()
                .map(purchaseOrderMapper::toResponsePurchaseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponsePurchaseOrderDTO getPurchaseOrderById(Long id) {
        return purchaseOrderRepository.findById(id)
                .map(purchaseOrderMapper::toResponsePurchaseOrderDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponsePurchaseOrderDTO> getPurchaseOrdersByStatus(PurchaseOrderStatusEnum status) {
        return purchaseOrderRepository.findByStatus(status)
                .stream()
                .map(purchaseOrderMapper::toResponsePurchaseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponsePurchaseOrderDTO> getPurchaseOrdersBySupplierId(Long supplierId) {
        if (!supplierRepository.existsById(supplierId)) {
            throw new ResourceNotFoundException("Supplier not found with id: " + supplierId);
        }
        return purchaseOrderRepository.findBySupplierId(supplierId)
                .stream()
                .map(purchaseOrderMapper::toResponsePurchaseOrderDTO)
                .toList();
    }

    @Transactional
    public ResponsePurchaseOrderDTO updatePurchaseOrder(Long id, RequestUpdatePurchaseOrderDTO request) {
        PurchaseOrder existing = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (existing.getStatus() != PurchaseOrderStatusEnum.DRAFT
                && existing.getStatus() != PurchaseOrderStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Only DRAFT or REJECTED purchase orders can be updated. Current status: " + existing.getStatus());
        }

        Supplier supplier = supplierRepository.findById(request.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with id: " + request.supplierId()));
        existing.setSupplier(supplier);

        PurchaseOrder updated = purchaseOrderRepository.save(existing);
        return purchaseOrderMapper.toResponsePurchaseOrderDTO(updated);
    }

    @Transactional
    public ResponsePurchaseOrderDTO submitPurchaseOrder(Long id) {
        PurchaseOrder existing = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (existing.getStatus() != PurchaseOrderStatusEnum.DRAFT
                && existing.getStatus() != PurchaseOrderStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Only DRAFT or REJECTED purchase orders can be submitted. Current status: " + existing.getStatus());
        }

        existing.setStatus(PurchaseOrderStatusEnum.SUBMITTED);
        existing.setSubmittedAt(LocalDateTime.now());
        existing.setRejectionReason(null);

        PurchaseOrder saved = purchaseOrderRepository.save(existing);
        return purchaseOrderMapper.toResponsePurchaseOrderDTO(saved);
    }

    @Transactional
    public ResponsePurchaseOrderDTO approvePurchaseOrder(Long id, RequestApprovePurchaseOrderDTO request) {
        PurchaseOrder existing = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (existing.getStatus() != PurchaseOrderStatusEnum.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Only SUBMITTED purchase orders can be approved. Current status: " + existing.getStatus());
        }

        if (existing.getCreatedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The creator cannot self-approve a purchase order.");
        }

        Account approver = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Approver account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(approver);
        existing.setStatus(PurchaseOrderStatusEnum.APPROVED);
        existing.setApprovedAt(LocalDateTime.now());
        existing.setRejectionReason(null);

        PurchaseOrder saved = purchaseOrderRepository.save(existing);
        return purchaseOrderMapper.toResponsePurchaseOrderDTO(saved);
    }

    @Transactional
    public ResponsePurchaseOrderDTO rejectPurchaseOrder(Long id, RequestRejectPurchaseOrderDTO request) {
        PurchaseOrder existing = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (existing.getStatus() != PurchaseOrderStatusEnum.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Only SUBMITTED purchase orders can be rejected. Current status: " + existing.getStatus());
        }

        if (existing.getCreatedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The creator cannot reject their own purchase order.");
        }

        Account reviewer = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reviewer account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(reviewer);
        existing.setStatus(PurchaseOrderStatusEnum.REJECTED);
        existing.setRejectionReason(request.rejectionReason());

        PurchaseOrder saved = purchaseOrderRepository.save(existing);
        return purchaseOrderMapper.toResponsePurchaseOrderDTO(saved);
    }

    @Transactional
    public void deletePurchaseOrder(Long id) {
        PurchaseOrder existing = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with id: " + id));

        if (existing.getStatus() == PurchaseOrderStatusEnum.APPROVED) {
            throw new IllegalArgumentException("Cannot delete an APPROVED purchase order.");
        }

        purchaseOrderRepository.delete(existing);
    }
}
