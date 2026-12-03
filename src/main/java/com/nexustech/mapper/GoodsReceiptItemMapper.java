package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateGoodsReceiptItemDTO;
import com.nexustech.dto.request.RequestUpdateGoodsReceiptItemDTO;
import com.nexustech.dto.response.ResponseGoodsReceiptItemDTO;
import com.nexustech.model.GoodsReceiptItem;

@Mapper(componentModel = "spring")
public interface GoodsReceiptItemMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "goodsReceipt", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    GoodsReceiptItem toGoodsReceiptItem(RequestCreateGoodsReceiptItemDTO requestDto);

    @Mapping(target = "goodsReceiptId", source = "goodsReceipt.id")
    @Mapping(target = "productVariantId", source = "productVariant.id")
    @Mapping(target = "productVariantSku", source = "productVariant.sku")
    ResponseGoodsReceiptItemDTO toResponseGoodsReceiptItemDTO(GoodsReceiptItem item);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "goodsReceipt", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    void updateGoodsReceiptItem(@MappingTarget GoodsReceiptItem item, RequestUpdateGoodsReceiptItemDTO dto);
}
