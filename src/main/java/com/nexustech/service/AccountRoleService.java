package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestAssignAccountRoleDTO;
import com.nexustech.dto.response.ResponseAccountRoleDTO;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.AccountRoleMapper;
import com.nexustech.model.Account;
import com.nexustech.model.AccountRole;
import com.nexustech.model.AccountRoleId;
import com.nexustech.model.Role;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.AccountRoleRepository;
import com.nexustech.repository.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AccountRoleService {

    private final AccountRoleRepository accountRoleRepository;
    private final AccountRepository accountRepository;
    private final RoleRepository roleRepository;
    private final AccountRoleMapper accountRoleMapper;

    @Transactional
    public ResponseAccountRoleDTO assignRoleToAccount(RequestAssignAccountRoleDTO request) {
        if (accountRoleRepository.existsByAccountIdAndRoleId(request.accountId(), request.roleId())) {
            throw new ResourceAlreadyExistsException(
                    "Role " + request.roleId() + " is already assigned to account " + request.accountId());
        }

        Account account = accountRepository.findById(request.accountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with id: " + request.accountId()));

        Role role = roleRepository.findById(request.roleId())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + request.roleId()));

        Account assignedByAccount = null;
        if (request.assignedByAccountId() != null) {
            assignedByAccount = accountRepository.findById(request.assignedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Assigning account not found with id: " + request.assignedByAccountId()));
        }

        AccountRole accountRole = AccountRole.builder()
                .id(new AccountRoleId(account.getId(), role.getId()))
                .account(account)
                .role(role)
                .assignedByAccount(assignedByAccount)
                .build();

        AccountRole saved = accountRoleRepository.save(accountRole);
        return accountRoleMapper.toResponseAccountRoleDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseAccountRoleDTO> getRolesByAccountId(Long accountId) {
        if (!accountRepository.existsById(accountId)) {
            throw new ResourceNotFoundException("Account not found with id: " + accountId);
        }
        return accountRoleRepository.findByAccountId(accountId)
                .stream()
                .map(accountRoleMapper::toResponseAccountRoleDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseAccountRoleDTO> getAccountsByRoleId(Long roleId) {
        if (!roleRepository.existsById(roleId)) {
            throw new ResourceNotFoundException("Role not found with id: " + roleId);
        }
        return accountRoleRepository.findByRoleId(roleId)
                .stream()
                .map(accountRoleMapper::toResponseAccountRoleDTO)
                .toList();
    }

    @Transactional
    public void removeRoleFromAccount(Long accountId, Long roleId) {
        AccountRoleId id = new AccountRoleId(accountId, roleId);
        AccountRole accountRole = accountRoleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "AccountRole not found for accountId=" + accountId + ", roleId=" + roleId));

        if (accountRole.getAccount().isLastAdminProtected() && accountRole.getRole().isSystemProtected()) {
            throw new IllegalArgumentException(
                    "Cannot remove a system-protected role from the last protected admin account.");
        }

        accountRoleRepository.delete(accountRole);
    }
}
