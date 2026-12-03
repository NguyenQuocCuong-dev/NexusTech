package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponsePurchaseOrderDTO;
import com.nexustech.model.PurchaseOrder;

@Mapper(componentModel = "spring")
public interface PurchaseOrderMapper {

    @Mapping(target = "supplierId", source = "supplier.id")
    @Mapping(target = "supplierName", source = "supplier.name")
    @Mapping(target = "createdByAccountId", source = "createdByAccount.id")
    @Mapping(target = "approvedByAccountId", source = "approvedByAccount.id")
    ResponsePurchaseOrderDTO toResponsePurchaseOrderDTO(PurchaseOrder purchaseOrder);
}
