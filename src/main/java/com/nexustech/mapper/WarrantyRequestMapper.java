package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseWarrantyRequestDTO;
import com.nexustech.model.WarrantyRequest;

@Mapper(componentModel = "spring")
public interface WarrantyRequestMapper {

    @Mapping(target = "customerId", source = "customer.id")
    @Mapping(target = "orderItemId", source = "orderItem.id")
    @Mapping(target = "productVariantId", source = "productVariant.id")
    @Mapping(target = "productVariantSku", source = "productVariant.sku")
    @Mapping(target = "intakeByAccountId", source = "intakeByAccount.id")
    @Mapping(target = "assignedToAccountId", source = "assignedToAccount.id")
    ResponseWarrantyRequestDTO toResponseWarrantyRequestDTO(WarrantyRequest warrantyRequest);
}
