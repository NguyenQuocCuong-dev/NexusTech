package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestAssignAccountRoleDTO;
import com.nexustech.dto.response.ResponseAccountRoleDTO;
import com.nexustech.service.AccountRoleService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/account-roles")
@RequiredArgsConstructor
public class AccountRoleController {

    private final AccountRoleService accountRoleService;

    @PostMapping
    public ResponseEntity<ResponseAccountRoleDTO> assignRoleToAccount(
            @Valid @RequestBody RequestAssignAccountRoleDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountRoleService.assignRoleToAccount(request));
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<ResponseAccountRoleDTO>> getRolesByAccountId(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountRoleService.getRolesByAccountId(accountId));
    }

    @GetMapping("/role/{roleId}")
    public ResponseEntity<List<ResponseAccountRoleDTO>> getAccountsByRoleId(@PathVariable Long roleId) {
        return ResponseEntity.ok(accountRoleService.getAccountsByRoleId(roleId));
    }

    @DeleteMapping("/account/{accountId}/role/{roleId}")
    public ResponseEntity<Void> removeRoleFromAccount(
            @PathVariable Long accountId,
            @PathVariable Long roleId) {
        accountRoleService.removeRoleFromAccount(accountId, roleId);
        return ResponseEntity.noContent().build();
    }
}
