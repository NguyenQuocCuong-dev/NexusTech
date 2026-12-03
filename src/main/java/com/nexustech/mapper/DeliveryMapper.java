package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseDeliveryDTO;
import com.nexustech.model.Delivery;

@Mapper(componentModel = "spring")
public interface DeliveryMapper {

    @Mapping(target = "orderId", source = "order.id")
    @Mapping(target = "assignedByAccountId", source = "assignedByAccount.id")
    @Mapping(target = "confirmedByAccountId", source = "confirmedByAccount.id")
    ResponseDeliveryDTO toResponseDeliveryDTO(Delivery delivery);
}
