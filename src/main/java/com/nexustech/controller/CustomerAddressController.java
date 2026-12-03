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

import com.nexustech.dto.request.RequestCreateCustomerAddressDTO;
import com.nexustech.dto.request.RequestUpdateCustomerAddressDTO;
import com.nexustech.dto.response.ResponseCustomerAddressDTO;
import com.nexustech.service.CustomerAddressService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/customer-addresses")
@RequiredArgsConstructor
public class CustomerAddressController {

    private final CustomerAddressService customerAddressService;

    @PostMapping
    public ResponseEntity<ResponseCustomerAddressDTO> createCustomerAddress(
            @Valid @RequestBody RequestCreateCustomerAddressDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customerAddressService.createCustomerAddress(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseCustomerAddressDTO>> getAllCustomerAddresses() {
        return ResponseEntity.ok(customerAddressService.getAllCustomerAddresses());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseCustomerAddressDTO> getCustomerAddressById(@PathVariable Long id) {
        return ResponseEntity.ok(customerAddressService.getCustomerAddressById(id));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<ResponseCustomerAddressDTO>> getAddressesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(customerAddressService.getAddressesByCustomerId(customerId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseCustomerAddressDTO> updateCustomerAddress(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateCustomerAddressDTO request) {
        return ResponseEntity.ok(customerAddressService.updateCustomerAddress(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomerAddress(@PathVariable Long id) {
        customerAddressService.deleteCustomerAddress(id);
        return ResponseEntity.noContent().build();
    }
}
