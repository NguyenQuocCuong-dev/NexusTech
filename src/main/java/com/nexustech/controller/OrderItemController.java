package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateOrderItemDTO;
import com.nexustech.dto.request.RequestUpdateOrderItemDTO;
import com.nexustech.dto.response.ResponseOrderItemDTO;
import com.nexustech.service.OrderItemService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/order-items")
@RequiredArgsConstructor
public class OrderItemController {

    private final OrderItemService orderItemService;

    @PostMapping
    public ResponseEntity<ResponseOrderItemDTO> createOrderItem(@Valid @RequestBody RequestCreateOrderItemDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderItemService.createOrderItem(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseOrderItemDTO> getOrderItemById(@PathVariable Long id) {
        return ResponseEntity.ok(orderItemService.getOrderItemById(id));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ResponseOrderItemDTO>> getItemsByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderItemService.getItemsByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseOrderItemDTO> updateOrderItem(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateOrderItemDTO request) {
        return ResponseEntity.ok(orderItemService.updateOrderItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrderItem(@PathVariable Long id) {
        orderItemService.deleteOrderItem(id);
        return ResponseEntity.noContent().build();
    }
}
