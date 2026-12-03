package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateProductImageDTO;
import com.nexustech.dto.request.RequestUpdateProductImageDTO;
import com.nexustech.dto.response.ResponseProductImageDTO;
import com.nexustech.model.ProductImage;

@Mapper(componentModel = "spring")
public interface ProductImageMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "sortOrder", ignore = true)
    ProductImage toProductImage(RequestCreateProductImageDTO requestDto);

    @Mapping(target = "productId", source = "product.id")
    ResponseProductImageDTO toResponseProductImageDTO(ProductImage productImage);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    @Mapping(target = "sortOrder", ignore = true)
    void updateProductImage(@MappingTarget ProductImage productImage, RequestUpdateProductImageDTO dto);
}
