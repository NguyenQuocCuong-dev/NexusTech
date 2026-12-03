package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCloseRepairRecordDTO;
import com.nexustech.dto.request.RequestCreateRepairRecordDTO;
import com.nexustech.dto.request.RequestUpdateRepairRecordDTO;
import com.nexustech.dto.response.ResponseRepairRecordDTO;
import com.nexustech.enums.RepairRecordStatusEnum;
import com.nexustech.service.RepairRecordService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/repair-records")
@RequiredArgsConstructor
public class RepairRecordController {

    private final RepairRecordService repairRecordService;

    @PostMapping
    public ResponseEntity<ResponseRepairRecordDTO> createRepairRecord(
            @Valid @RequestBody RequestCreateRepairRecordDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repairRecordService.createRepairRecord(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseRepairRecordDTO>> getAllRepairRecords() {
        return ResponseEntity.ok(repairRecordService.getAllRepairRecords());
    }

    @GetMapping(params = "status")
    public ResponseEntity<List<ResponseRepairRecordDTO>> getRepairRecordsByStatus(
            @RequestParam RepairRecordStatusEnum status) {
        return ResponseEntity.ok(repairRecordService.getRepairRecordsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseRepairRecordDTO> getRepairRecordById(@PathVariable Long id) {
        return ResponseEntity.ok(repairRecordService.getRepairRecordById(id));
    }

    @GetMapping("/warranty-request/{warrantyRequestId}")
    public ResponseEntity<List<ResponseRepairRecordDTO>> getRepairRecordsByWarrantyRequestId(
            @PathVariable Long warrantyRequestId) {
        return ResponseEntity.ok(repairRecordService.getRepairRecordsByWarrantyRequestId(warrantyRequestId));
    }

    @GetMapping("/technician/{technicianAccountId}")
    public ResponseEntity<List<ResponseRepairRecordDTO>> getRepairRecordsByTechnicianAccountId(
            @PathVariable Long technicianAccountId) {
        return ResponseEntity.ok(repairRecordService.getRepairRecordsByTechnicianAccountId(technicianAccountId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseRepairRecordDTO> updateRepairRecord(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateRepairRecordDTO request) {
        return ResponseEntity.ok(repairRecordService.updateRepairRecord(id, request));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<ResponseRepairRecordDTO> closeRepairRecord(
            @PathVariable Long id,
            @Valid @RequestBody RequestCloseRepairRecordDTO request) {
        return ResponseEntity.ok(repairRecordService.closeRepairRecord(id, request));
    }
}
