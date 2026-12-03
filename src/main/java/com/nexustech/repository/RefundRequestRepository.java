package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.RefundRequestStatusEnum;
import com.nexustech.model.RefundRequest;

public interface RefundRequestRepository extends JpaRepository<RefundRequest, Long> {

    List<RefundRequest> findByPaymentId(Long paymentId);

    List<RefundRequest> findByStatus(RefundRequestStatusEnum status);
}
