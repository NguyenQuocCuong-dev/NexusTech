package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponsePromotionUsageDTO;
import com.nexustech.model.PromotionUsage;

@Mapper(componentModel = "spring")
public interface PromotionUsageMapper {

    @Mapping(target = "promotionId", source = "promotion.id")
    @Mapping(target = "promotionCode", source = "promotion.code")
    @Mapping(target = "orderId", source = "order.id")
    @Mapping(target = "customerId", source = "customer.id")
    ResponsePromotionUsageDTO toResponsePromotionUsageDTO(PromotionUsage promotionUsage);
}
