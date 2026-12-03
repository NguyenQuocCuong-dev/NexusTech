package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestAssignAccountPermissionDTO;
import com.nexustech.dto.response.ResponseAccountPermissionDTO;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.AccountPermissionMapper;
import com.nexustech.model.Account;
import com.nexustech.model.AccountPermission;
import com.nexustech.model.AccountPermissionId;
import com.nexustech.model.Permission;
import com.nexustech.repository.AccountPermissionRepository;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.PermissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AccountPermissionService {

    private final AccountPermissionRepository accountPermissionRepository;
    private final AccountRepository accountRepository;
    private final PermissionRepository permissionRepository;
    private final AccountPermissionMapper accountPermissionMapper;

    @Transactional
    public ResponseAccountPermissionDTO grantPermissionToAccount(RequestAssignAccountPermissionDTO request) {
        if (accountPermissionRepository.existsByAccountIdAndPermissionId(request.accountId(), request.permissionId())) {
            throw new ResourceAlreadyExistsException(
                    "Permission " + request.permissionId() + " is already granted to account " + request.accountId());
        }

        Account account = accountRepository.findById(request.accountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with id: " + request.accountId()));

        Permission permission = permissionRepository.findById(request.permissionId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Permission not found with id: " + request.permissionId()));

        if (permission.isDeprecated()) {
            throw new IllegalArgumentException(
                    "Cannot grant deprecated permission: " + permission.getPermissionKey());
        }

        Account grantedByAccount = null;
        if (request.grantedByAccountId() != null) {
            grantedByAccount = accountRepository.findById(request.grantedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Granting account not found with id: " + request.grantedByAccountId()));
        }

        AccountPermission accountPermission = AccountPermission.builder()
                .id(new AccountPermissionId(account.getId(), permission.getId()))
                .account(account)
                .permission(permission)
                .grantedByAccount(grantedByAccount)
                .build();

        AccountPermission saved = accountPermissionRepository.save(accountPermission);
        return accountPermissionMapper.toResponseAccountPermissionDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseAccountPermissionDTO> getPermissionsByAccountId(Long accountId) {
        if (!accountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Account not found with id: " + accountId);
        }
        return accountPermissionRepository.findByAccountId(accountId)
                .stream()
                .map(accountPermissionMapper::toResponseAccountPermissionDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseAccountPermissionDTO> getAccountsByPermissionId(Long permissionId) {
        if (!permissionRepository.existsById(permissionId)) {
            throw new ResourceNotFoundException("Permission not found with id: " + permissionId);
        }
        return accountPermissionRepository.findByPermissionId(permissionId)
                .stream()
                .map(accountPermissionMapper::toResponseAccountPermissionDTO)
                .toList();
    }

    @Transactional
    public void revokePermissionFromAccount(Long accountId, Long permissionId) {
        AccountPermissionId id = new AccountPermissionId(accountId, permissionId);
        if (!accountPermissionRepository.existsById(id)) {
            throw new ResourceNotFoundException(
                    "AccountPermission not found for accountId=" + accountId + ", permissionId=" + permissionId);
        }
        accountPermissionRepository.deleteById(id);
    }
}
