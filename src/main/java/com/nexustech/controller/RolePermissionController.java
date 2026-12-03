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

import com.nexustech.dto.request.RequestAssignRolePermissionDTO;
import com.nexustech.dto.response.ResponseRolePermissionDTO;
import com.nexustech.service.RolePermissionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/role-permissions")
@RequiredArgsConstructor
public class RolePermissionController {

    private final RolePermissionService rolePermissionService;

    @PostMapping
    public ResponseEntity<ResponseRolePermissionDTO> assignPermissionToRole(
            @Valid @RequestBody RequestAssignRolePermissionDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(rolePermissionService.assignPermissionToRole(request));
    }

    @GetMapping("/role/{roleId}")
    public ResponseEntity<List<ResponseRolePermissionDTO>> getPermissionsByRoleId(@PathVariable Long roleId) {
        return ResponseEntity.ok(rolePermissionService.getPermissionsByRoleId(roleId));
    }

    @GetMapping("/permission/{permissionId}")
    public ResponseEntity<List<ResponseRolePermissionDTO>> getRolesByPermissionId(@PathVariable Long permissionId) {
        return ResponseEntity.ok(rolePermissionService.getRolesByPermissionId(permissionId));
    }

    @DeleteMapping("/role/{roleId}/permission/{permissionId}")
    public ResponseEntity<Void> revokePermissionFromRole(
            @PathVariable Long roleId,
            @PathVariable Long permissionId) {
        rolePermissionService.revokePermissionFromRole(roleId, permissionId);
        return ResponseEntity.noContent().build();
    }
}
