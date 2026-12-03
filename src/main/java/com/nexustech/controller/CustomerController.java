package com.nexustech.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.response.ResponseGetAccountInfoDTO;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;
import com.nexustech.service.AccountService;
import com.nexustech.service.CustomerService;

import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/customers")
public class CustomerController {
    final private AccountService accountService;
    final private CustomerService customerService;

    @PostMapping("/create")
    public ResponseEntity<?> createNewCustomer(
            @Valid @RequestBody RequestCreateNewAccountDTO requestCreateNewUserDTO) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customerService.createNewCustomer(requestCreateNewUserDTO));
    }

    @GetMapping(params = "id")
    public ResponseEntity<?> getCustomerInforById(@RequestParam Long id) {
        return ResponseEntity.ok(customerService.getCustomer(id));
    }

    @GetMapping(params = "email")
    public ResponseEntity<?> getCustomerInforByEmail(
            @RequestParam String email) {

        ResponseGetAccountInfoDTO account = accountService.getAccountInfoByEmail(email);
        Customer customer = customerService.findCustomerByAccountId(account.id());

        return ResponseEntity.ok(customer);
    }

    @GetMapping
    public ResponseEntity<?> getAllCustomer() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }
}
