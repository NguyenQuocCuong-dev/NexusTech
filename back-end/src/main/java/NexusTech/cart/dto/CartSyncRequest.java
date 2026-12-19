package NexusTech.cart.dto;

import java.util.List;

import jakarta.validation.Valid;

public record CartSyncRequest(
    List<@Valid CartItemDto> items
) {
}
