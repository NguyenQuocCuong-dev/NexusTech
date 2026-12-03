package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseCreateNewUserDTO;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;

@Mapper(componentModel = "spring")
public interface CustomerMapper {
    ResponseCreateNewUserDTO toResponseCreateNewUserDTO(Customer customer);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "loyaltyPoints", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    Customer toCustomer(Account account);

}
