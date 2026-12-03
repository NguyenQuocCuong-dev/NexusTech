package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateSupplierDTO;
import com.nexustech.dto.request.RequestUpdateSupplierDTO;
import com.nexustech.dto.response.ResponseSupplierDTO;
import com.nexustech.model.Supplier;

@Mapper(componentModel = "spring")
public interface SupplierMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Supplier toSupplier(RequestCreateSupplierDTO requestDto);

    ResponseSupplierDTO toResponseSupplierDTO(Supplier supplier);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    void updateSupplier(@MappingTarget Supplier supplier, RequestUpdateSupplierDTO dto);
}
