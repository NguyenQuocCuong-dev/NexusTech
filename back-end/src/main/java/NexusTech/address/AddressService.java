package NexusTech.address;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.address.dto.AddressResponse;
import NexusTech.address.dto.CreateAddressRequest;
import NexusTech.common.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AddressService {

    private final UserAddressRepository addressRepository;
    private final AddressMapper addressMapper;

    @Transactional(readOnly = true)
    public List<AddressResponse> listMyAddresses(Long userId) {
        return addressRepository
            .findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId)
            .stream()
            .map(addressMapper::toResponse)
            .toList();
    }

    @Transactional
    public AddressResponse createAddress(Long userId, CreateAddressRequest request) {
        List<UserAddress> existing = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
        boolean makeDefault = Boolean.TRUE.equals(request.isDefault()) || existing.isEmpty();

        if (makeDefault && !existing.isEmpty()) {
            for (UserAddress item : existing) {
                if (Boolean.TRUE.equals(item.getIsDefault())) {
                    item.setIsDefault(Boolean.FALSE);
                    addressRepository.save(item);
                }
            }
        }

        UserAddress entity = new UserAddress();
        entity.setUserId(userId);
        entity.setLabel(request.label() != null && !request.label().isBlank() ? request.label().trim() : "Nhà riêng");
        entity.setRecipientName(request.name().trim());
        entity.setPhone(request.phone().trim());
        entity.setAddress(request.address().trim());
        entity.setIsDefault(makeDefault);

        UserAddress saved = addressRepository.save(entity);
        return addressMapper.toResponse(saved);
    }

    @Transactional
    public AddressResponse setDefaultAddress(Long userId, Long id) {
        UserAddress target = addressRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ #" + id));

        List<UserAddress> all = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
        for (UserAddress item : all) {
            boolean shouldBeDefault = item.getId().equals(target.getId());
            if (!Boolean.valueOf(shouldBeDefault).equals(item.getIsDefault())) {
                item.setIsDefault(shouldBeDefault);
                addressRepository.save(item);
            }
        }
        target.setIsDefault(Boolean.TRUE);
        return addressMapper.toResponse(target);
    }

    @Transactional
    public void deleteAddress(Long userId, Long id) {
        UserAddress target = addressRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ #" + id));

        boolean wasDefault = Boolean.TRUE.equals(target.getIsDefault());
        addressRepository.delete(target);

        if (wasDefault) {
            List<UserAddress> remaining = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
            if (!remaining.isEmpty()) {
                UserAddress nextDefault = remaining.get(0);
                nextDefault.setIsDefault(Boolean.TRUE);
                addressRepository.save(nextDefault);
            }
        }
    }
}
