package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.ReturnRequestStatusEnum;
import com.nexustech.model.ReturnRequest;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {

    List<ReturnRequest> findByCustomerId(Long customerId);

    List<ReturnRequest> findByOrderItemId(Long orderItemId);

    List<ReturnRequest> findByStatus(ReturnRequestStatusEnum status);
}
