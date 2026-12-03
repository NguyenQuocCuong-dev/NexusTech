package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestConfirmGoodsReceiptDTO;
import com.nexustech.dto.request.RequestCreateGoodsReceiptDTO;
import com.nexustech.dto.response.ResponseGoodsReceiptDTO;
import com.nexustech.enums.GoodsReceiptStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.GoodsReceiptMapper;
import com.nexustech.model.Account;
import com.nexustech.model.GoodsReceipt;
import com.nexustech.model.PurchaseOrder;
import com.nexustech.model.Store;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.GoodsReceiptRepository;
import com.nexustech.repository.PurchaseOrderRepository;
import com.nexustech.repository.StoreRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class GoodsReceiptService {

    private final GoodsReceiptRepository goodsReceiptRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final StoreRepository storeRepository;
    private final AccountRepository accountRepository;
    private final GoodsReceiptMapper goodsReceiptMapper;

    @Transactional
    public ResponseGoodsReceiptDTO createGoodsReceipt(RequestCreateGoodsReceiptDTO request) {
        PurchaseOrder purchaseOrder = null;
        if (request.purchaseOrderId() != null) {
            purchaseOrder = purchaseOrderRepository.findById(request.purchaseOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Purchase order not found with id: " + request.purchaseOrderId()));
        }

        Store store = storeRepository.findById(request.storeId())
                .orElseThrow(() -> new ResourceNotFoundException("Store not found with id: " + request.storeId()));

        Account creator = accountRepository.findById(request.createdByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Creator account not found with id: " + request.createdByAccountId()));

        GoodsReceipt receipt = GoodsReceipt.builder()
                .purchaseOrder(purchaseOrder)
                .store(store)
                .createdByAccount(creator)
                .status(GoodsReceiptStatusEnum.PENDING)
                .build();

        GoodsReceipt saved = goodsReceiptRepository.save(receipt);
        return goodsReceiptMapper.toResponseGoodsReceiptDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseGoodsReceiptDTO> getAllGoodsReceipts() {
        return goodsReceiptRepository.findAll()
                .stream()
                .map(goodsReceiptMapper::toResponseGoodsReceiptDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseGoodsReceiptDTO getGoodsReceiptById(Long id) {
        return goodsReceiptRepository.findById(id)
                .map(goodsReceiptMapper::toResponseGoodsReceiptDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Goods receipt not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseGoodsReceiptDTO> getGoodsReceiptsByStoreId(Long storeId) {
        if (!storeRepository.existsById(storeId)) {
            throw new ResourceNotFoundException("Store not found with id: " + storeId);
        }
        return goodsReceiptRepository.findByStoreId(storeId)
                .stream()
                .map(goodsReceiptMapper::toResponseGoodsReceiptDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseGoodsReceiptDTO> getGoodsReceiptsByPurchaseOrderId(Long purchaseOrderId) {
        if (!purchaseOrderRepository.existsById(purchaseOrderId)) {
            throw new ResourceNotFoundException("Purchase order not found with id: " + purchaseOrderId);
        }
        return goodsReceiptRepository.findByPurchaseOrderId(purchaseOrderId)
                .stream()
                .map(goodsReceiptMapper::toResponseGoodsReceiptDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseGoodsReceiptDTO> getGoodsReceiptsByStatus(GoodsReceiptStatusEnum status) {
        return goodsReceiptRepository.findByStatus(status)
                .stream()
                .map(goodsReceiptMapper::toResponseGoodsReceiptDTO)
                .toList();
    }

    @Transactional
    public ResponseGoodsReceiptDTO confirmGoodsReceipt(Long id, RequestConfirmGoodsReceiptDTO request) {
        GoodsReceipt existing = goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Goods receipt not found with id: " + id));

        if (existing.getStatus() != GoodsReceiptStatusEnum.PENDING) {
            throw new IllegalArgumentException(
                    "Only PENDING goods receipts can be confirmed. Current status: " + existing.getStatus());
        }

        Account confirmer = accountRepository.findById(request.confirmedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Confirming account not found with id: " + request.confirmedByAccountId()));

        existing.setConfirmedByAccount(confirmer);
        existing.setStatus(GoodsReceiptStatusEnum.CONFIRMED);
        existing.setConfirmedAt(LocalDateTime.now());

        GoodsReceipt saved = goodsReceiptRepository.save(existing);
        return goodsReceiptMapper.toResponseGoodsReceiptDTO(saved);
    }

    @Transactional
    public void deleteGoodsReceipt(Long id) {
        GoodsReceipt existing = goodsReceiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Goods receipt not found with id: " + id));

        if (existing.getStatus() == GoodsReceiptStatusEnum.CONFIRMED) {
            throw new IllegalArgumentException("Cannot delete a CONFIRMED goods receipt.");
        }

        goodsReceiptRepository.delete(existing);
    }
}
