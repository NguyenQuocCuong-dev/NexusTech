package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateOrderDTO;
import com.nexustech.dto.request.RequestUpdateOrderStatusDTO;
import com.nexustech.dto.response.ResponseOrderDTO;
import com.nexustech.enums.OrderChannelEnum;
import com.nexustech.enums.OrderStatusEnum;
import com.nexustech.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<ResponseOrderDTO> createOrder(@Valid @RequestBody RequestCreateOrderDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseOrderDTO>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseOrderDTO>> getOrdersByStatus(@RequestParam OrderStatusEnum status) {
        return ResponseEntity.ok(orderService.getOrdersByStatus(status));
    }

    @GetMapping(params = "channel")
    public ResponseEntity<List<ResponseOrderDTO>> getOrdersByChannel(@RequestParam OrderChannelEnum channel) {
        return ResponseEntity.ok(orderService.getOrdersByChannel(channel));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseOrderDTO> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<ResponseOrderDTO>> getOrdersByAccountId(@PathVariable Long accountId) {
        return ResponseEntity.ok(orderService.getOrdersByAccountId(accountId));
    }

    @GetMapping("/store/{storeId}")
    public ResponseEntity<List<ResponseOrderDTO>> getOrdersByStoreId(@PathVariable Long storeId) {
        return ResponseEntity.ok(orderService.getOrdersByStoreId(storeId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ResponseOrderDTO> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateOrderStatusDTO request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request));
    }
}
