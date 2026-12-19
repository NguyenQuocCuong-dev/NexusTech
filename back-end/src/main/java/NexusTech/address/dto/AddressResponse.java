package NexusTech.address.dto;

import NexusTech.address.UserAddress;

public record AddressResponse(
    Long id,
    String label,
    String name,
    String phone,
    String address,
    Boolean isDefault
) {
    public static AddressResponse from(UserAddress entity) {
        return new AddressResponse(
            entity.getId(),
            entity.getLabel(),
            entity.getRecipientName(),
            entity.getPhone(),
            entity.getAddress(),
            Boolean.TRUE.equals(entity.getIsDefault())
        );
    }
}
