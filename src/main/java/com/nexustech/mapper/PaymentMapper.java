package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponsePaymentDTO;
import com.nexustech.model.Payment;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(target = "orderId", source = "order.id")
    @Mapping(target = "recordedByAccountId", source = "recordedByAccount.id")
    ResponsePaymentDTO toResponsePaymentDTO(Payment payment);
}
