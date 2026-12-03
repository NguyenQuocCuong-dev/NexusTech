package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateDeliveryDTO;
import com.nexustech.dto.request.RequestUpdateDeliveryDTO;
import com.nexustech.dto.response.ResponseDeliveryDTO;
import com.nexustech.enums.DeliveryStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.DeliveryMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Delivery;
import com.nexustech.model.Order;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.DeliveryRepository;
import com.nexustech.repository.OrderRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final OrderRepository orderRepository;
    private final AccountRepository accountRepository;
    private final DeliveryMapper deliveryMapper;

    @Transactional
    public ResponseDeliveryDTO createDelivery(RequestCreateDeliveryDTO request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.orderId()));

        Account assignedBy = null;
        if (request.assignedByAccountId() != null) {
            assignedBy = accountRepository.findById(request.assignedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Assigning account not found with id: " + request.assignedByAccountId()));
        }

        DeliveryStatusEnum initialStatus = (request.carrier() != null && !request.carrier().isBlank())
                ? DeliveryStatusEnum.ASSIGNED
                : DeliveryStatusEnum.PENDING;

        Delivery delivery = Delivery.builder()
                .order(order)
                .assignedByAccount(assignedBy)
                .carrier(request.carrier())
                .status(initialStatus)
                .build();

        Delivery saved = deliveryRepository.save(delivery);
        return deliveryMapper.toResponseDeliveryDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseDeliveryDTO> getAllDeliveries() {
        return deliveryRepository.findAll()
                .stream()
                .map(deliveryMapper::toResponseDeliveryDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseDeliveryDTO getDeliveryById(Long id) {
        return deliveryRepository.findById(id)
                .map(deliveryMapper::toResponseDeliveryDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseDeliveryDTO> getDeliveriesByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        return deliveryRepository.findByOrderId(orderId)
                .stream()
                .map(deliveryMapper::toResponseDeliveryDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseDeliveryDTO> getDeliveriesByStatus(DeliveryStatusEnum status) {
        return deliveryRepository.findByStatus(status)
                .stream()
                .map(deliveryMapper::toResponseDeliveryDTO)
                .toList();
    }

    @Transactional
    public ResponseDeliveryDTO updateDelivery(Long id, RequestUpdateDeliveryDTO request) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery not found with id: " + id));

        if (request.assignedByAccountId() != null) {
            Account assignedBy = accountRepository.findById(request.assignedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Assigning account not found with id: " + request.assignedByAccountId()));
            existing.setAssignedByAccount(assignedBy);
        }

        if (request.confirmedByAccountId() != null) {
            Account confirmedBy = accountRepository.findById(request.confirmedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Confirming account not found with id: " + request.confirmedByAccountId()));
            existing.setConfirmedByAccount(confirmedBy);
        }

        if (request.carrier() != null) {
            existing.setCarrier(request.carrier());
        }

        if (request.status() != null) {
            existing.setStatus(request.status());
            if (request.status() == DeliveryStatusEnum.DELIVERED && existing.getConfirmedAt() == null) {
                existing.setConfirmedAt(LocalDateTime.now());
            }
        }

        Delivery updated = deliveryRepository.save(existing);
        return deliveryMapper.toResponseDeliveryDTO(updated);
    }
}
