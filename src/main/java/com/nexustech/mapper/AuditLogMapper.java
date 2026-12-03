package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.request.RequestCreateAuditLogDTO;
import com.nexustech.dto.response.ResponseAuditLogDTO;
import com.nexustech.model.AuditLog;

@Mapper(componentModel = "spring")
public interface AuditLogMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "actorAccount", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    AuditLog toAuditLog(RequestCreateAuditLogDTO requestDto);

    @Mapping(target = "actorAccountId", source = "actorAccount.id")
    @Mapping(target = "actorUserName", source = "actorAccount.userName")
    ResponseAuditLogDTO toResponseAuditLogDTO(AuditLog auditLog);
}
