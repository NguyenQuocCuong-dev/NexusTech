package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateOrderItemDTO;
import com.nexustech.dto.request.RequestUpdateOrderItemDTO;
import com.nexustech.dto.response.ResponseOrderItemDTO;
import com.nexustech.enums.OrderStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.OrderItemMapper;
import com.nexustech.model.Order;
import com.nexustech.model.OrderItem;
import com.nexustech.model.ProductVariant;
import com.nexustech.repository.OrderItemRepository;
import com.nexustech.repository.OrderRepository;
import com.nexustech.repository.ProductVariantRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderItemService {

    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;
    private final ProductVariantRepository productVariantRepository;
    private final OrderItemMapper orderItemMapper;

    @Transactional
    public ResponseOrderItemDTO createOrderItem(RequestCreateOrderItemDTO request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.orderId()));

        if (order.getStatus() != OrderStatusEnum.NEW) {
            throw new IllegalArgumentException(
                    "Cannot add items to an order with status: " + order.getStatus());
        }

        ProductVariant variant = productVariantRepository.findById(request.productVariantId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product variant not found with id: " + request.productVariantId()));

        OrderItem item = orderItemMapper.toOrderItem(request);
        item.setOrder(order);
        item.setProductVariant(variant);

        OrderItem saved = orderItemRepository.save(item);
        return orderItemMapper.toResponseOrderItemDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseOrderItemDTO> getItemsByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        return orderItemRepository.findByOrderId(orderId)
                .stream()
                .map(orderItemMapper::toResponseOrderItemDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseOrderItemDTO getOrderItemById(Long id) {
        return orderItemRepository.findById(id)
                .map(orderItemMapper::toResponseOrderItemDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Order item not found with id: " + id));
    }

    @Transactional
    public ResponseOrderItemDTO updateOrderItem(Long id, RequestUpdateOrderItemDTO request) {
        OrderItem existing = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order item not found with id: " + id));

        if (existing.getOrder().getStatus() != OrderStatusEnum.NEW) {
            throw new IllegalArgumentException(
                    "Cannot update items in an order with status: " + existing.getOrder().getStatus());
        }

        orderItemMapper.updateOrderItem(existing, request);
        OrderItem updated = orderItemRepository.save(existing);
        return orderItemMapper.toResponseOrderItemDTO(updated);
    }

    @Transactional
    public void deleteOrderItem(Long id) {
        OrderItem existing = orderItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order item not found with id: " + id));

        if (existing.getOrder().getStatus() != OrderStatusEnum.NEW) {
            throw new IllegalArgumentException(
                    "Cannot delete items from an order with status: " + existing.getOrder().getStatus());
        }

        orderItemRepository.delete(existing);
    }
}
