package NexusTech.cart;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.cart.dto.CartItemDto;
import NexusTech.cart.dto.CartSyncRequest;
import NexusTech.common.ApiResponse;
import NexusTech.security.AuthPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CartItemDto>>> getMyCart(
        @AuthenticationPrincipal AuthPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(principal.userId())));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<List<CartItemDto>>> syncMyCart(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CartSyncRequest request
    ) {
        List<CartItemDto> saved = cartService.saveCart(principal.userId(), request.items());
        return ResponseEntity.ok(ApiResponse.ok("Đã đồng bộ giỏ hàng", saved));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearMyCart(
        @AuthenticationPrincipal AuthPrincipal principal
    ) {
        cartService.clearCart(principal.userId());
        return ResponseEntity.ok(ApiResponse.okMessage("Đã xóa giỏ hàng"));
    }
}
