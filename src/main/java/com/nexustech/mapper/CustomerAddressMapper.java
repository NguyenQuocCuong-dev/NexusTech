package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import com.nexustech.dto.request.RequestCreateCustomerAddressDTO;
import com.nexustech.dto.request.RequestUpdateCustomerAddressDTO;
import com.nexustech.dto.response.ResponseCustomerAddressDTO;
import com.nexustech.model.CustomerAddress;

@Mapper(componentModel = "spring")
public interface CustomerAddressMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "defaultAddress", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    CustomerAddress toCustomerAddress(RequestCreateCustomerAddressDTO requestDto);

    @Mapping(target = "customerId", source = "customer.id")
    ResponseCustomerAddressDTO toResponseCustomerAddressDTO(CustomerAddress address);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "defaultAddress", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    void updateCustomerAddress(@MappingTarget CustomerAddress address, RequestUpdateCustomerAddressDTO dto);
}
