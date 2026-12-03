package com.nexustech.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.response.ResponsePermissionDTO;
import com.nexustech.service.PermissionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping
    public ResponseEntity<List<ResponsePermissionDTO>> getAllPermissions() {
        return ResponseEntity.ok(permissionService.getAllPermissions());
    }

    @GetMapping("/active")
    public ResponseEntity<List<ResponsePermissionDTO>> getActivePermissions() {
        return ResponseEntity.ok(permissionService.getActivePermissions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponsePermissionDTO> getPermissionById(@PathVariable Long id) {
        return ResponseEntity.ok(permissionService.getPermissionById(id));
    }

    @GetMapping("/key/{permissionKey}")
    public ResponseEntity<ResponsePermissionDTO> getPermissionByKey(@PathVariable String permissionKey) {
        return ResponseEntity.ok(permissionService.getPermissionByKey(permissionKey));
    }

    @GetMapping(params = "domain")
    public ResponseEntity<List<ResponsePermissionDTO>> getPermissionsByDomain(@RequestParam String domain) {
        return ResponseEntity.ok(permissionService.getPermissionsByDomain(domain));
    }
}
