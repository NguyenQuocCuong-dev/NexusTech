package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateNewAccountDTO;
import com.nexustech.dto.request.RequestUpdateAccountInforDTO;
import com.nexustech.dto.response.ResponseCreateNewAccountDTO;
import com.nexustech.dto.response.ResponseGetAccountInfoDTO;
import com.nexustech.model.Account;

@Mapper(componentModel = "spring")
public interface AccountMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "lastAdminProtected", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Account toAccount(RequestCreateNewAccountDTO requestDto);

    ResponseCreateNewAccountDTO toResponseCreateNewAccountDTO(Account account);

    @Mapping(target = "address", ignore = true)
    ResponseGetAccountInfoDTO toAccountInfo(Account account);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "lastAdminProtected", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateAccount(@MappingTarget Account account, RequestUpdateAccountInforDTO dto);
}
