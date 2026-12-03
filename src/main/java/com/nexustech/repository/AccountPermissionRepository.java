package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.model.AccountPermission;
import com.nexustech.model.AccountPermissionId;

public interface AccountPermissionRepository extends JpaRepository<AccountPermission, AccountPermissionId> {

    List<AccountPermission> findByAccountId(Long accountId);

    List<AccountPermission> findByPermissionId(Long permissionId);

    boolean existsByAccountIdAndPermissionId(Long accountId, Long permissionId);
}
