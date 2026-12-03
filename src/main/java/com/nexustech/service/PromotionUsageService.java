package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreatePromotionUsageDTO;
import com.nexustech.dto.response.ResponsePromotionUsageDTO;
import com.nexustech.enums.PromotionStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PromotionUsageMapper;
import com.nexustech.model.Customer;
import com.nexustech.model.Order;
import com.nexustech.model.Promotion;
import com.nexustech.model.PromotionUsage;
import com.nexustech.repository.CustomerRepository;
import com.nexustech.repository.OrderRepository;
import com.nexustech.repository.PromotionRepository;
import com.nexustech.repository.PromotionUsageRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PromotionUsageService {

    private final PromotionUsageRepository promotionUsageRepository;
    private final PromotionRepository promotionRepository;
    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final PromotionUsageMapper promotionUsageMapper;

    @Transactional
    public ResponsePromotionUsageDTO createPromotionUsage(RequestCreatePromotionUsageDTO request) {
        Promotion promotion = promotionRepository.findById(request.promotionId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Promotion not found with id: " + request.promotionId()));

        if (promotion.getStatus() != PromotionStatusEnum.ACTIVE) {
            throw new IllegalArgumentException(
                    "Promotion is not ACTIVE. Current status: " + promotion.getStatus());
        }

        if (promotion.getUsageLimit() != null) {
            long currentUsage = promotionUsageRepository.countByPromotionId(promotion.getId());
            if (currentUsage >= promotion.getUsageLimit()) {
                throw new IllegalArgumentException("Promotion usage limit has been reached.");
            }
        }

        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.orderId()));

        Customer customer = null;
        if (request.customerId() != null) {
            customer = customerRepository.findById(request.customerId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Customer not found with id: " + request.customerId()));
        }

        PromotionUsage usage = PromotionUsage.builder()
                .promotion(promotion)
                .order(order)
                .customer(customer)
                .build();

        PromotionUsage saved = promotionUsageRepository.save(usage);
        return promotionUsageMapper.toResponsePromotionUsageDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePromotionUsageDTO> getUsagesByPromotionId(Long promotionId) {
        if (!promotionRepository.existsById(promotionId)) {
            throw new ResourceNotFoundException("Promotion not found with id: " + promotionId);
        }
        return promotionUsageRepository.findByPromotionId(promotionId)
                .stream()
                .map(promotionUsageMapper::toResponsePromotionUsageDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponsePromotionUsageDTO> getUsagesByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        return promotionUsageRepository.findByOrderId(orderId)
                .stream()
                .map(promotionUsageMapper::toResponsePromotionUsageDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponsePromotionUsageDTO> getUsagesByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return promotionUsageRepository.findByCustomerId(customerId)
                .stream()
                .map(promotionUsageMapper::toResponsePromotionUsageDTO)
                .toList();
    }
}
