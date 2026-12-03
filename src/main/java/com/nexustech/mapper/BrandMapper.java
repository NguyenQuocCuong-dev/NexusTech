package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateBrandDTO;
import com.nexustech.dto.request.RequestUpdateBrandDTO;
import com.nexustech.dto.response.ResponseBrandDTO;
import com.nexustech.model.Brand;

@Mapper(componentModel = "spring")
public interface BrandMapper {

    @Mapping(target = "id", ignore = true)
    Brand toBrand(RequestCreateBrandDTO requestDto);

    ResponseBrandDTO toResponseBrandDTO(Brand brand);

    @Mapping(target = "id", ignore = true)
    void updateBrand(@MappingTarget Brand brand, RequestUpdateBrandDTO dto);
}
