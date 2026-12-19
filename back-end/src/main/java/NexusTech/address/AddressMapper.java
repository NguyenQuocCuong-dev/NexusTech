package NexusTech.address;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import NexusTech.address.dto.AddressResponse;

@Mapper(componentModel = "spring")
public interface AddressMapper {

    @Mapping(target = "name", source = "recipientName")
    @Mapping(target = "isDefault", expression = "java(Boolean.TRUE.equals(entity.getIsDefault()))")
    AddressResponse toResponse(UserAddress entity);
}
