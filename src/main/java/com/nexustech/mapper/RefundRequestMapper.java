package com.nexustech.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.nexustech.dto.response.ResponseRefundRequestDTO;
import com.nexustech.model.RefundRequest;

@Mapper(componentModel = "spring")
public interface RefundRequestMapper {

    @Mapping(target = "paymentId", source = "payment.id")
    @Mapping(target = "requestedByAccountId", source = "requestedByAccount.id")
    @Mapping(target = "approvedByAccountId", source = "approvedByAccount.id")
    @Mapping(target = "executedByAccountId", source = "executedByAccount.id")
    ResponseRefundRequestDTO toResponseRefundRequestDTO(RefundRequest refundRequest);
}
