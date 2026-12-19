package NexusTech.voucher;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import NexusTech.voucher.dto.VoucherResponse;

@Mapper(componentModel = "spring")
public interface VoucherMapper {

    @Mapping(target = "conditionText", expression = "java(voucher.getConditionText() != null ? voucher.getConditionText() : \"\")")
    @Mapping(target = "active", expression = "java(Boolean.TRUE.equals(voucher.getActive()))")
    @Mapping(target = "used", source = "used")
    VoucherResponse toResponse(Voucher voucher, long used);
}
