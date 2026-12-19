package NexusTech.address;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.address.dto.AddressResponse;
import NexusTech.address.dto.CreateAddressRequest;
import NexusTech.common.ApiResponse;
import NexusTech.security.AuthPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<AddressResponse>>> listMyAddresses(
        @AuthenticationPrincipal AuthPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(addressService.listMyAddresses(principal.userId())));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AddressResponse>> createAddress(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateAddressRequest request
    ) {
        AddressResponse created = addressService.createAddress(principal.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Thêm địa chỉ thành công", created));
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<ApiResponse<AddressResponse>> setDefaultAddress(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable Long id
    ) {
        AddressResponse updated = addressService.setDefaultAddress(principal.userId(), id);
        return ResponseEntity.ok(ApiResponse.ok("Đã đặt địa chỉ mặc định", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable Long id
    ) {
        addressService.deleteAddress(principal.userId(), id);
        return ResponseEntity.ok(ApiResponse.okMessage("Đã xóa địa chỉ thành công"));
    }
}
