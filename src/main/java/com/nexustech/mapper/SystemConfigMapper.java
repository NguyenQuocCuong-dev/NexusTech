package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateSystemConfigDTO;
import com.nexustech.dto.request.RequestUpdateSystemConfigDTO;
import com.nexustech.dto.response.ResponseSystemConfigDTO;
import com.nexustech.model.SystemConfig;

@Mapper(componentModel = "spring")
public interface SystemConfigMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "updatedByAccount", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    SystemConfig toSystemConfig(RequestCreateSystemConfigDTO requestDto);

    @Mapping(target = "updatedByAccountId", source = "updatedByAccount.id")
    ResponseSystemConfigDTO toResponseSystemConfigDTO(SystemConfig systemConfig);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "configKey", ignore = true)
    @Mapping(target = "updatedByAccount", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateSystemConfig(@MappingTarget SystemConfig systemConfig, RequestUpdateSystemConfigDTO dto);
}
