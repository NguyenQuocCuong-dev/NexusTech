package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateOrderDTO;
import com.nexustech.dto.request.RequestUpdateOrderStatusDTO;
import com.nexustech.dto.response.ResponseOrderDTO;
import com.nexustech.enums.OrderChannelEnum;
import com.nexustech.enums.OrderStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.OrderMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Order;
import com.nexustech.model.OrderStatusHistory;
import com.nexustech.model.Store;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.OrderRepository;
import com.nexustech.repository.OrderStatusHistoryRepository;
import com.nexustech.repository.StoreRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final AccountRepository accountRepository;
    private final StoreRepository storeRepository;
    private final OrderMapper orderMapper;

    @Transactional
    public ResponseOrderDTO createOrder(RequestCreateOrderDTO request) {
        Account customerAccount = null;
        if (request.accountId() != null) {
            customerAccount = accountRepository.findById(request.accountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Account not found with id: " + request.accountId()));
        }

        Account createdByAccount = null;
        if (request.createdByAccountId() != null) {
            createdByAccount = accountRepository.findById(request.createdByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Creator account not found with id: " + request.createdByAccountId()));
        }

        Store store = null;
        if (request.storeId() != null) {
            store = storeRepository.findById(request.storeId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Store not found with id: " + request.storeId()));
        }

        Order order = Order.builder()
                .channel(request.channel())
                .account(customerAccount)
                .createdByAccount(createdByAccount)
                .store(store)
                .status(OrderStatusEnum.NEW)
                .totalAmount(request.totalAmount())
                .build();

        Order saved = orderRepository.save(order);

        Account initialActor = createdByAccount != null ? createdByAccount : customerAccount;
        orderStatusHistoryRepository.save(OrderStatusHistory.builder()
                .order(saved)
                .status(saved.getStatus())
                .changedByAccount(initialActor)
                .build());

        return orderMapper.toResponseOrderDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderDTO> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(orderMapper::toResponseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseOrderDTO getOrderById(Long id) {
        return orderRepository.findById(id)
                .map(orderMapper::toResponseOrderDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderDTO> getOrdersByAccountId(Long accountId) {
        if (!accountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Account not found with id: " + accountId);
        }
        return orderRepository.findByAccountId(accountId)
                .stream()
                .map(orderMapper::toResponseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderDTO> getOrdersByStoreId(Long storeId) {
        if (!storeRepository.existsById(storeId)) {
            throw new ResourceNotFoundException("Store not found with id: " + storeId);
        }
        return orderRepository.findByStoreId(storeId)
                .stream()
                .map(orderMapper::toResponseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderDTO> getOrdersByStatus(OrderStatusEnum status) {
        return orderRepository.findByStatus(status)
                .stream()
                .map(orderMapper::toResponseOrderDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderDTO> getOrdersByChannel(OrderChannelEnum channel) {
        return orderRepository.findByChannel(channel)
                .stream()
                .map(orderMapper::toResponseOrderDTO)
                .toList();
    }

    @Transactional
    public ResponseOrderDTO updateOrderStatus(Long id, RequestUpdateOrderStatusDTO request) {
        Order existing = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        if (existing.getStatus() == OrderStatusEnum.COMPLETED || existing.getStatus() == OrderStatusEnum.CANCELLED) {
            throw new IllegalArgumentException(
                    "Cannot change status of an order that is already " + existing.getStatus());
        }

        if (request.status() == OrderStatusEnum.CANCELLED
                && (request.cancelReason() == null || request.cancelReason().isBlank())) {
            throw new IllegalArgumentException("Cancel reason is required when cancelling an order.");
        }

        Account changedBy = null;
        if (request.changedByAccountId() != null) {
            changedBy = accountRepository.findById(request.changedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Account not found with id: " + request.changedByAccountId()));
        }

        existing.setStatus(request.status());
        if (request.status() == OrderStatusEnum.CANCELLED) {
            existing.setCancelReason(request.cancelReason());
        }

        Order updated = orderRepository.save(existing);

        orderStatusHistoryRepository.save(OrderStatusHistory.builder()
                .order(updated)
                .status(updated.getStatus())
                .changedByAccount(changedBy)
                .build());

        return orderMapper.toResponseOrderDTO(updated);
    }
}
