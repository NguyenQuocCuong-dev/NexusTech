package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateProductVariantDTO;
import com.nexustech.dto.request.RequestUpdateProductVariantDTO;
import com.nexustech.dto.response.ResponseProductVariantDTO;
import com.nexustech.model.ProductVariant;

@Mapper(componentModel = "spring")
public interface ProductVariantMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "status", ignore = true)
    ProductVariant toProductVariant(RequestCreateProductVariantDTO requestDto);

    @Mapping(target = "productId", source = "product.id")
    @Mapping(target = "productName", source = "product.name")
    ResponseProductVariantDTO toResponseProductVariantDTO(ProductVariant variant);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "status", ignore = true)
    void updateProductVariant(@MappingTarget ProductVariant variant, RequestUpdateProductVariantDTO dto);
}
