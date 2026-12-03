package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseReturnRequestDTO;
import com.nexustech.model.ReturnRequest;

@Mapper(componentModel = "spring")
public interface ReturnRequestMapper {

    @Mapping(target = "orderItemId", source = "orderItem.id")
    @Mapping(target = "customerId", source = "customer.id")
    @Mapping(target = "approvedByAccountId", source = "approvedByAccount.id")
    @Mapping(target = "processedByAccountId", source = "processedByAccount.id")
    ResponseReturnRequestDTO toResponseReturnRequestDTO(ReturnRequest returnRequest);
}
