package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.RepairRecordStatusEnum;
import com.nexustech.model.RepairRecord;

public interface RepairRecordRepository extends JpaRepository<RepairRecord, Long> {

    List<RepairRecord> findByWarrantyRequestId(Long warrantyRequestId);

    List<RepairRecord> findByTechnicianAccountId(Long technicianAccountId);

    List<RepairRecord> findByStatus(RepairRecordStatusEnum status);
}
