package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateStoreDTO;
import com.nexustech.dto.request.RequestUpdateStoreDTO;
import com.nexustech.dto.response.ResponseStoreDTO;
import com.nexustech.model.Store;

@Mapper(componentModel = "spring")
public interface StoreMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "type", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Store toStore(RequestCreateStoreDTO requestDto);

    ResponseStoreDTO toResponseStoreDTO(Store store);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "type", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    void updateStore(@MappingTarget Store store, RequestUpdateStoreDTO dto);
}
