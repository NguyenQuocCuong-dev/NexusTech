package NexusTech.order.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;

public record CreateOrderRequest(
    String code,
    String customerName,
    String customerEmail,
    String customerPhone,
    String shippingAddress,
    String paymentMethod,
    Long subtotal,
    String voucherCode,
    Long voucherDiscount,
    Long shippingFee,
    Long vatFee,
    Long total,
    @NotEmpty(message = "Đơn hàng phải có ít nhất 1 sản phẩm")
    List<OrderItemInput> items
) {
    public record OrderItemInput(
        String id,
        String slug,
        String name,
        String variant,
        Integer qty,
        Long price
    ) {
    }
}
