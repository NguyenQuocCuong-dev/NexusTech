package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseAccountRoleDTO;
import com.nexustech.model.AccountRole;

@Mapper(componentModel = "spring")
public interface AccountRoleMapper {

    @Mapping(target = "accountId", source = "account.id")
    @Mapping(target = "accountUserName", source = "account.userName")
    @Mapping(target = "roleId", source = "role.id")
    @Mapping(target = "roleName", source = "role.name")
    @Mapping(target = "assignedByAccountId", source = "assignedByAccount.id")
    ResponseAccountRoleDTO toResponseAccountRoleDTO(AccountRole accountRole);
}
