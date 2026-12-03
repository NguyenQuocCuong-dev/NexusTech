package com.nexustech.mapper;

import org.mapstruct.Mapper;

import com.nexustech.dto.response.ResponsePermissionDTO;
import com.nexustech.model.Permission;

@Mapper(componentModel = "spring")
public interface PermissionMapper {

    ResponsePermissionDTO toResponsePermissionDTO(Permission permission);
}
