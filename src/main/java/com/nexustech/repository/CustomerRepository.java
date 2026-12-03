package com.nexustech.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.model.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findById(Long id);

    Optional<Customer> findCustomerByAccountId(Long accountId);
}
