package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCloseRepairRecordDTO;
import com.nexustech.dto.request.RequestCreateRepairRecordDTO;
import com.nexustech.dto.request.RequestUpdateRepairRecordDTO;
import com.nexustech.dto.response.ResponseRepairRecordDTO;
import com.nexustech.enums.RepairRecordStatusEnum;
import com.nexustech.enums.WarrantyRequestStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.RepairRecordMapper;
import com.nexustech.model.Account;
import com.nexustech.model.RepairRecord;
import com.nexustech.model.WarrantyRequest;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.RepairRecordRepository;
import com.nexustech.repository.WarrantyRequestRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RepairRecordService {

    private final RepairRecordRepository repairRecordRepository;
    private final WarrantyRequestRepository warrantyRequestRepository;
    private final AccountRepository accountRepository;
    private final RepairRecordMapper repairRecordMapper;

    @Transactional
    public ResponseRepairRecordDTO createRepairRecord(RequestCreateRepairRecordDTO request) {
        WarrantyRequest warrantyRequest = warrantyRequestRepository.findById(request.warrantyRequestId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Warranty request not found with id: " + request.warrantyRequestId()));

        Account technician = null;
        if (request.technicianAccountId() != null) {
            technician = accountRepository.findById(request.technicianAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Technician account not found with id: " + request.technicianAccountId()));
        }

        RepairRecord record = RepairRecord.builder()
                .warrantyRequest(warrantyRequest)
                .technicianAccount(technician)
                .diagnosis(request.diagnosis())
                .workPerformed(request.workPerformed())
                .cost(request.cost())
                .status(RepairRecordStatusEnum.IN_PROGRESS)
                .build();

        if (warrantyRequest.getStatus() != WarrantyRequestStatusEnum.CLOSED) {
            warrantyRequest.setStatus(WarrantyRequestStatusEnum.IN_PROGRESS);
            warrantyRequestRepository.save(warrantyRequest);
        }

        RepairRecord saved = repairRecordRepository.save(record);
        return repairRecordMapper.toResponseRepairRecordDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseRepairRecordDTO> getAllRepairRecords() {
        return repairRecordRepository.findAll()
                .stream()
                .map(repairRecordMapper::toResponseRepairRecordDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseRepairRecordDTO getRepairRecordById(Long id) {
        return repairRecordRepository.findById(id)
                .map(repairRecordMapper::toResponseRepairRecordDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Repair record not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseRepairRecordDTO> getRepairRecordsByWarrantyRequestId(Long warrantyRequestId) {
        if (!warrantyRequestRepository.existsById(warrantyRequestId)) {
            throw new ResourceNotFoundException("Warranty request not found with id: " + warrantyRequestId);
        }
        return repairRecordRepository.findByWarrantyRequestId(warrantyRequestId)
                .stream()
                .map(repairRecordMapper::toResponseRepairRecordDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseRepairRecordDTO> getRepairRecordsByTechnicianAccountId(Long technicianAccountId) {
        if (!accountRepository.existsById(technicianAccountId)) {
            throw new ResourceNotFoundException("Account not found with id: " + technicianAccountId);
        }
        return repairRecordRepository.findByTechnicianAccountId(technicianAccountId)
                .stream()
                .map(repairRecordMapper::toResponseRepairRecordDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseRepairRecordDTO> getRepairRecordsByStatus(RepairRecordStatusEnum status) {
        return repairRecordRepository.findByStatus(status)
                .stream()
                .map(repairRecordMapper::toResponseRepairRecordDTO)
                .toList();
    }

    @Transactional
    public ResponseRepairRecordDTO updateRepairRecord(Long id, RequestUpdateRepairRecordDTO request) {
        RepairRecord existing = repairRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Repair record not found with id: " + id));

        if (existing.getStatus() == RepairRecordStatusEnum.COMPLETED) {
            throw new IllegalArgumentException("Cannot update a COMPLETED repair record.");
        }

        if (request.technicianAccountId() != null) {
            Account technician = accountRepository.findById(request.technicianAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Technician account not found with id: " + request.technicianAccountId()));
            existing.setTechnicianAccount(technician);
        }

        if (request.diagnosis() != null) {
            existing.setDiagnosis(request.diagnosis());
        }
        if (request.workPerformed() != null) {
            existing.setWorkPerformed(request.workPerformed());
        }
        if (request.cost() != null) {
            existing.setCost(request.cost());
        }

        RepairRecord updated = repairRecordRepository.save(existing);
        return repairRecordMapper.toResponseRepairRecordDTO(updated);
    }

    @Transactional
    public ResponseRepairRecordDTO closeRepairRecord(Long id, RequestCloseRepairRecordDTO request) {
        RepairRecord existing = repairRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Repair record not found with id: " + id));

        if (existing.getStatus() == RepairRecordStatusEnum.COMPLETED) {
            throw new IllegalArgumentException("Repair record is already COMPLETED.");
        }

        Account closedBy = accountRepository.findById(request.closedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Closing account not found with id: " + request.closedByAccountId()));

        existing.setClosedByAccount(closedBy);
        existing.setStatus(RepairRecordStatusEnum.COMPLETED);
        existing.setClosedAt(LocalDateTime.now());

        RepairRecord saved = repairRecordRepository.save(existing);
        return repairRecordMapper.toResponseRepairRecordDTO(saved);
    }
}
