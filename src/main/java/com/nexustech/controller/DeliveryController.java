package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateDeliveryDTO;
import com.nexustech.dto.request.RequestUpdateDeliveryDTO;
import com.nexustech.dto.response.ResponseDeliveryDTO;
import com.nexustech.enums.DeliveryStatusEnum;
import com.nexustech.service.DeliveryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/deliveries")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryService deliveryService;

    @PostMapping
    public ResponseEntity<ResponseDeliveryDTO> createDelivery(@Valid @RequestBody RequestCreateDeliveryDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(deliveryService.createDelivery(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseDeliveryDTO>> getAllDeliveries() {
        return ResponseEntity.ok(deliveryService.getAllDeliveries());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseDeliveryDTO>> getDeliveriesByStatus(@RequestParam DeliveryStatusEnum status) {
        return ResponseEntity.ok(deliveryService.getDeliveriesByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseDeliveryDTO> getDeliveryById(@PathVariable Long id) {
        return ResponseEntity.ok(deliveryService.getDeliveryById(id));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ResponseDeliveryDTO>> getDeliveriesByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(deliveryService.getDeliveriesByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseDeliveryDTO> updateDelivery(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateDeliveryDTO request) {
        return ResponseEntity.ok(deliveryService.updateDelivery(id, request));
    }
}
