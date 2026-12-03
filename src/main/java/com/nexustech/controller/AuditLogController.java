package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateAuditLogDTO;
import com.nexustech.dto.response.ResponseAuditLogDTO;
import com.nexustech.service.AuditLogService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @PostMapping
    public ResponseEntity<ResponseAuditLogDTO> createAuditLog(@Valid @RequestBody RequestCreateAuditLogDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(auditLogService.createAuditLog(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseAuditLogDTO>> getAllAuditLogs() {
        return ResponseEntity.ok(auditLogService.getAllAuditLogs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseAuditLogDTO> getAuditLogById(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogService.getAuditLogById(id));
    }

    @GetMapping("/actor/{actorAccountId}")
    public ResponseEntity<List<ResponseAuditLogDTO>> getAuditLogsByActorAccountId(
            @PathVariable Long actorAccountId) {
        return ResponseEntity.ok(auditLogService.getAuditLogsByActorAccountId(actorAccountId));
    }

    @GetMapping(params = { "entityType", "entityId" })
    public ResponseEntity<List<ResponseAuditLogDTO>> getAuditLogsByEntity(
            @RequestParam String entityType,
            @RequestParam Long entityId) {
        return ResponseEntity.ok(auditLogService.getAuditLogsByEntity(entityType, entityId));
    }

    @GetMapping(params = "action")
    public ResponseEntity<List<ResponseAuditLogDTO>> getAuditLogsByAction(@RequestParam String action) {
        return ResponseEntity.ok(auditLogService.getAuditLogsByAction(action));
    }
}
