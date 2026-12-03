package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateSystemConfigDTO;
import com.nexustech.dto.request.RequestUpdateSystemConfigDTO;
import com.nexustech.dto.response.ResponseSystemConfigDTO;
import com.nexustech.service.SystemConfigService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/system-configs")
@RequiredArgsConstructor
public class SystemConfigController {

    private final SystemConfigService systemConfigService;

    @PostMapping
    public ResponseEntity<ResponseSystemConfigDTO> createSystemConfig(
            @Valid @RequestBody RequestCreateSystemConfigDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(systemConfigService.createSystemConfig(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseSystemConfigDTO>> getAllSystemConfigs() {
        return ResponseEntity.ok(systemConfigService.getAllSystemConfigs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseSystemConfigDTO> getSystemConfigById(@PathVariable Long id) {
        return ResponseEntity.ok(systemConfigService.getSystemConfigById(id));
    }

    @GetMapping("/key/{configKey}")
    public ResponseEntity<ResponseSystemConfigDTO> getSystemConfigByKey(@PathVariable String configKey) {
        return ResponseEntity.ok(systemConfigService.getSystemConfigByKey(configKey));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResponseSystemConfigDTO> updateSystemConfig(
            @PathVariable Long id,
            @Valid @RequestBody RequestUpdateSystemConfigDTO request) {
        return ResponseEntity.ok(systemConfigService.updateSystemConfig(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSystemConfig(@PathVariable Long id) {
        systemConfigService.deleteSystemConfig(id);
        return ResponseEntity.noContent().build();
    }
}
