package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreatePromotionDTO;
import com.nexustech.dto.request.RequestUpdatePromotionDTO;
import com.nexustech.dto.response.ResponsePromotionDTO;
import com.nexustech.model.Promotion;

@Mapper(componentModel = "spring")
public interface PromotionMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdByAccount", ignore = true)
    @Mapping(target = "approvedByAccount", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "approvedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Promotion toPromotion(RequestCreatePromotionDTO requestDto);

    @Mapping(target = "createdByAccountId", source = "createdByAccount.id")
    @Mapping(target = "approvedByAccountId", source = "approvedByAccount.id")
    ResponsePromotionDTO toResponsePromotionDTO(Promotion promotion);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdByAccount", ignore = true)
    @Mapping(target = "approvedByAccount", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "approvedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    void updatePromotion(@MappingTarget Promotion promotion, RequestUpdatePromotionDTO dto);
}
