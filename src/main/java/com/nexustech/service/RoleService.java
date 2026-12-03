package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateRoleDTO;
import com.nexustech.dto.request.RequestUpdateRoleDTO;
import com.nexustech.dto.response.ResponseRoleDTO;
import com.nexustech.enums.RoleStatusEnum;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.RoleMapper;
import com.nexustech.model.Role;
import com.nexustech.repository.AccountRoleRepository;
import com.nexustech.repository.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleRepository roleRepository;
    private final AccountRoleRepository accountRoleRepository;
    private final RoleMapper roleMapper;

    @Transactional
    public ResponseRoleDTO createRole(RequestCreateRoleDTO request) {
        if (roleRepository.existsByNameIgnoreCase(request.name())) {
            throw new ResourceAlreadyExistsException("Role already exists with name: " + request.name());
        }

        Role role = roleMapper.toRole(request);
        if (request.systemProtected() != null) {
            role.setSystemProtected(request.systemProtected());
        }
        if (request.status() != null) {
            role.setStatus(request.status());
        }

        Role savedRole = roleRepository.save(role);
        return roleMapper.toResponseRoleDTO(savedRole);
    }

    @Transactional(readOnly = true)
    public List<ResponseRoleDTO> getAllRoles() {
        return roleRepository.findAll()
                .stream()
                .map(roleMapper::toResponseRoleDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseRoleDTO getRoleById(Long id) {
        return roleRepository.findById(id)
                .map(roleMapper::toResponseRoleDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));
    }

    @Transactional
    public ResponseRoleDTO updateRole(Long id, RequestUpdateRoleDTO request) {
        Role existingRole = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));

        roleRepository.findByNameIgnoreCase(request.name())
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ResourceAlreadyExistsException("Role already exists with name: " + request.name());
                });

        roleMapper.updateRole(existingRole, request);
        if (request.status() != null) {
            if (existingRole.isSystemProtected() && request.status() != RoleStatusEnum.ACTIVE) {
                throw new IllegalArgumentException("Cannot deactivate or delete a system-protected role.");
            }
            existingRole.setStatus(request.status());
        }

        Role updatedRole = roleRepository.save(existingRole);
        return roleMapper.toResponseRoleDTO(updatedRole);
    }

    @Transactional
    public void deleteRole(Long id) {
        Role existingRole = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));

        if (existingRole.isSystemProtected()) {
            throw new IllegalArgumentException("Cannot delete a system-protected role.");
        }

        if (accountRoleRepository.existsByRoleId(id)) {
            throw new IllegalArgumentException("Cannot delete role because it is still assigned to one or more accounts.");
        }

        existingRole.setStatus(RoleStatusEnum.DELETED);
        roleRepository.save(existingRole);
    }
}
