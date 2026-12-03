package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateSystemConfigDTO;
import com.nexustech.dto.request.RequestUpdateSystemConfigDTO;
import com.nexustech.dto.response.ResponseSystemConfigDTO;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.SystemConfigMapper;
import com.nexustech.model.Account;
import com.nexustech.model.SystemConfig;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.SystemConfigRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigRepository systemConfigRepository;
    private final AccountRepository accountRepository;
    private final SystemConfigMapper systemConfigMapper;

    @Transactional
    public ResponseSystemConfigDTO createSystemConfig(RequestCreateSystemConfigDTO request) {
        if (systemConfigRepository.existsByConfigKey(request.configKey())) {
            throw new ResourceAlreadyExistsException("System config already exists with key: " + request.configKey());
        }

        SystemConfig config = systemConfigMapper.toSystemConfig(request);
        if (request.updatedByAccountId() != null) {
            Account account = accountRepository.findById(request.updatedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Account not found with id: " + request.updatedByAccountId()));
            config.setUpdatedByAccount(account);
        }

        SystemConfig saved = systemConfigRepository.save(config);
        return systemConfigMapper.toResponseSystemConfigDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseSystemConfigDTO> getAllSystemConfigs() {
        return systemConfigRepository.findAll()
                .stream()
                .map(systemConfigMapper::toResponseSystemConfigDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseSystemConfigDTO getSystemConfigById(Long id) {
        return systemConfigRepository.findById(id)
                .map(systemConfigMapper::toResponseSystemConfigDTO)
                .orElseThrow(() -> new ResourceNotFoundException("System config not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public ResponseSystemConfigDTO getSystemConfigByKey(String configKey) {
        return systemConfigRepository.findByConfigKey(configKey)
                .map(systemConfigMapper::toResponseSystemConfigDTO)
                .orElseThrow(() -> new ResourceNotFoundException("System config not found with key: " + configKey));
    }

    @Transactional
    public ResponseSystemConfigDTO updateSystemConfig(Long id, RequestUpdateSystemConfigDTO request) {
        SystemConfig existingConfig = systemConfigRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("System config not found with id: " + id));

        systemConfigMapper.updateSystemConfig(existingConfig, request);

        if (request.updatedByAccountId() != null) {
            Account account = accountRepository.findById(request.updatedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Account not found with id: " + request.updatedByAccountId()));
            existingConfig.setUpdatedByAccount(account);
        }

        SystemConfig updated = systemConfigRepository.save(existingConfig);
        return systemConfigMapper.toResponseSystemConfigDTO(updated);
    }

    @Transactional
    public void deleteSystemConfig(Long id) {
        if (!systemConfigRepository.existsById(id)) {
            throw new ResourceNotFoundException("System config not found with id: " + id);
        }
        systemConfigRepository.deleteById(id);
    }
}
