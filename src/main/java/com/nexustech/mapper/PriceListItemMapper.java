package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreatePriceListItemDTO;
import com.nexustech.dto.request.RequestUpdatePriceListItemDTO;
import com.nexustech.dto.response.ResponsePriceListItemDTO;
import com.nexustech.model.PriceListItem;

@Mapper(componentModel = "spring")
public interface PriceListItemMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "priceList", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    PriceListItem toPriceListItem(RequestCreatePriceListItemDTO requestDto);

    @Mapping(target = "priceListId", source = "priceList.id")
    @Mapping(target = "productVariantId", source = "productVariant.id")
    @Mapping(target = "productVariantSku", source = "productVariant.sku")
    ResponsePriceListItemDTO toResponsePriceListItemDTO(PriceListItem item);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "priceList", ignore = true)
    @Mapping(target = "productVariant", ignore = true)
    void updatePriceListItem(@MappingTarget PriceListItem item, RequestUpdatePriceListItemDTO dto);
}
