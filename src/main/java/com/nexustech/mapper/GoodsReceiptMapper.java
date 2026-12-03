package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseGoodsReceiptDTO;
import com.nexustech.model.GoodsReceipt;

@Mapper(componentModel = "spring")
public interface GoodsReceiptMapper {

    @Mapping(target = "purchaseOrderId", source = "purchaseOrder.id")
    @Mapping(target = "storeId", source = "store.id")
    @Mapping(target = "storeName", source = "store.name")
    @Mapping(target = "createdByAccountId", source = "createdByAccount.id")
    @Mapping(target = "confirmedByAccountId", source = "confirmedByAccount.id")
    ResponseGoodsReceiptDTO toResponseGoodsReceiptDTO(GoodsReceipt goodsReceipt);
}
