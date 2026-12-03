package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.response.ResponseCreateNewUserDTO;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.CustomerMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;
import com.nexustech.repository.CustomerRepository;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerService {
    final private AccountService accountService;
    final private CustomerRepository customerRepository;
    final private CustomerMapper customerMapper;

    @Transactional
    public ResponseCreateNewUserDTO createNewCustomer(RequestCreateNewAccountDTO requestCreateNewUserDTO) {
        Account newAccount = accountService.createAccount(requestCreateNewUserDTO);
        Customer newCustomer = Customer.builder().account(newAccount).build();

        return customerMapper.toResponseCreateNewUserDTO(customerRepository.save(newCustomer));
    }

    @Transactional(readOnly = true)
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Customer getCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer isn't exist!"));
    }

    @Transactional(readOnly = true)
    public Customer findCustomerByAccountId(Long accountId) {
        return customerRepository.findCustomerByAccountId(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer isn't exist!"));
    }
}
