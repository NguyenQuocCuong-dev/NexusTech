package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreatePurchaseOrderItemDTO;
import com.nexustech.dto.request.RequestUpdatePurchaseOrderItemDTO;
import com.nexustech.dto.response.ResponsePurchaseOrderItemDTO;
import com.nexustech.model.PurchaseOrderItem;

@Mapper(componentModel = "spring")
public interface PurchaseOrderItemMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "purchaseOrder", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    PurchaseOrderItem toPurchaseOrderItem(RequestCreatePurchaseOrderItemDTO requestDto);

    @Mapping(target = "purchaseOrderId", source = "purchaseOrder.id")
    @Mapping(target = "productVariantId", source = "productVariant.id")
    @Mapping(target = "productVariantSku", source = "productVariant.sku")
    ResponsePurchaseOrderItemDTO toResponsePurchaseOrderItemDTO(PurchaseOrderItem item);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "purchaseOrder", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    void updatePurchaseOrderItem(@MappingTarget PurchaseOrderItem item, RequestUpdatePurchaseOrderItemDTO dto);
}
