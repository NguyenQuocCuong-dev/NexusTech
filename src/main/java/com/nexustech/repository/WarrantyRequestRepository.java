package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.WarrantyRequestStatusEnum;
import com.nexustech.model.WarrantyRequest;

public interface WarrantyRequestRepository extends JpaRepository<WarrantyRequest, Long> {

    List<WarrantyRequest> findByCustomerId(Long customerId);

    List<WarrantyRequest> findByStatus(WarrantyRequestStatusEnum status);

    List<WarrantyRequest> findByAssignedToAccountId(Long assignedToAccountId);
}
