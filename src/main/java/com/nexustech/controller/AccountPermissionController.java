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

import com.nexustech.dto.request.RequestAssignAccountPermissionDTO;
import com.nexustech.dto.response.ResponseAccountPermissionDTO;
import com.nexustech.service.AccountPermissionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/account-permissions")
@RequiredArgsConstructor
public class AccountPermissionController {

    private final AccountPermissionService accountPermissionService;

    @PostMapping
    public ResponseEntity<ResponseAccountPermissionDTO> grantPermissionToAccount(
            @Valid @RequestBody RequestAssignAccountPermissionDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountPermissionService.grantPermissionToAccount(request));
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<ResponseAccountPermissionDTO>> getPermissionsByAccountId(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountPermissionService.getPermissionsByAccountId(accountId));
    }

    @GetMapping("/permission/{permissionId}")
    public ResponseEntity<List<ResponseAccountPermissionDTO>> getAccountsByPermissionId(
            @PathVariable Long permissionId) {
        return ResponseEntity.ok(accountPermissionService.getAccountsByPermissionId(permissionId));
    }

    @DeleteMapping("/account/{accountId}/permission/{permissionId}")
    public ResponseEntity<Void> revokePermissionFromAccount(
            @PathVariable Long accountId,
            @PathVariable Long permissionId) {
        accountPermissionService.revokePermissionFromAccount(accountId, permissionId);
        return ResponseEntity.noContent().build();
    }
}
