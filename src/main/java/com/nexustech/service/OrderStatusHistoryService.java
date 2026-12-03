package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.response.ResponseOrderStatusHistoryDTO;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.OrderStatusHistoryMapper;
import com.nexustech.repository.OrderRepository;
import com.nexustech.repository.OrderStatusHistoryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderStatusHistoryService {

    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final OrderRepository orderRepository;
    private final OrderStatusHistoryMapper orderStatusHistoryMapper;

    @Transactional(readOnly = true)
    public List<ResponseOrderStatusHistoryDTO> getHistoryByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        return orderStatusHistoryRepository.findByOrderIdOrderByChangedAtAsc(orderId)
                .stream()
                .map(orderStatusHistoryMapper::toResponseOrderStatusHistoryDTO)
                .toList();
    }
}
