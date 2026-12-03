package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateCustomerAddressDTO;
import com.nexustech.dto.request.RequestUpdateCustomerAddressDTO;
import com.nexustech.dto.response.ResponseCustomerAddressDTO;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.CustomerAddressMapper;
import com.nexustech.model.Customer;
import com.nexustech.model.CustomerAddress;
import com.nexustech.repository.CustomerAddressRepository;
import com.nexustech.repository.CustomerRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerAddressService {

    private final CustomerAddressRepository customerAddressRepository;
    private final CustomerRepository customerRepository;
    private final CustomerAddressMapper customerAddressMapper;

    @Transactional
    public ResponseCustomerAddressDTO createCustomerAddress(RequestCreateCustomerAddressDTO request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + request.customerId()));

        CustomerAddress newAddress = customerAddressMapper.toCustomerAddress(request);
        newAddress.setCustomer(customer);

        boolean isDefault = Boolean.TRUE.equals(request.defaultAddress());
        if (isDefault) {
            clearDefaultAddressForCustomer(customer.getId());
        }
        newAddress.setDefaultAddress(isDefault);

        CustomerAddress saved = customerAddressRepository.save(newAddress);
        return customerAddressMapper.toResponseCustomerAddressDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseCustomerAddressDTO> getAllCustomerAddresses() {
        return customerAddressRepository.findAll()
                .stream()
                .map(customerAddressMapper::toResponseCustomerAddressDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseCustomerAddressDTO getCustomerAddressById(Long id) {
        return customerAddressRepository.findById(id)
                .map(customerAddressMapper::toResponseCustomerAddressDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Customer address not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseCustomerAddressDTO> getAddressesByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return customerAddressRepository.findByCustomerId(customerId)
                .stream()
                .map(customerAddressMapper::toResponseCustomerAddressDTO)
                .toList();
    }

    @Transactional
    public ResponseCustomerAddressDTO updateCustomerAddress(Long id, RequestUpdateCustomerAddressDTO request) {
        CustomerAddress existingAddress = customerAddressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer address not found with id: " + id));

        customerAddressMapper.updateCustomerAddress(existingAddress, request);

        if (request.defaultAddress() != null) {
            if (request.defaultAddress()) {
                clearDefaultAddressForCustomer(existingAddress.getCustomer().getId());
            }
            existingAddress.setDefaultAddress(request.defaultAddress());
        }

        CustomerAddress updated = customerAddressRepository.save(existingAddress);
        return customerAddressMapper.toResponseCustomerAddressDTO(updated);
    }

    @Transactional
    public void deleteCustomerAddress(Long id) {
        if (!customerAddressRepository.existsById(id)) {
            throw new ResourceNotFoundException("Customer address not found with id: " + id);
        }
        customerAddressRepository.deleteById(id);
    }

    private void clearDefaultAddressForCustomer(Long customerId) {
        List<CustomerAddress> currentDefaults = customerAddressRepository.findByCustomerIdAndDefaultAddressTrue(customerId);
        for (CustomerAddress address : currentDefaults) {
            address.setDefaultAddress(false);
        }
        customerAddressRepository.saveAll(currentDefaults);
    }
}
