package NexusTech.order.dto;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

import NexusTech.order.Order;
import NexusTech.order.OrderItem;

public record OrderResponse(
    Long id,
    String code,
    Long userId,
    String customerName,
    String customerEmail,
    String customerPhone,
    String shippingAddress,
    String paymentMethod,
    String status,
    String date,
    Long subtotal,
    String voucherCode,
    Long voucherDiscount,
    Long shippingFee,
    Long vatFee,
    Long total,
    List<OrderItemDto> items
) {
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy")
        .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    public record OrderItemDto(
        String id,
        String slug,
        String name,
        String variant,
        Integer qty,
        Long price
    ) {
        public static OrderItemDto from(OrderItem item) {
            return new OrderItemDto(
                item.getProductId() != null ? String.valueOf(item.getProductId()) : null,
                item.getProductSlug(),
                item.getProductName(),
                item.getVariant(),
                item.getQty(),
                item.getPrice()
            );
        }
    }

    public static OrderResponse from(Order order) {
        String formattedDate = order.getCreatedAt() != null
            ? VN_DATE.format(order.getCreatedAt())
            : "";

        return new OrderResponse(
            order.getId(),
            order.getCode(),
            order.getUserId(),
            order.getCustomerName(),
            order.getCustomerEmail(),
            order.getCustomerPhone(),
            order.getShippingAddress(),
            order.getPaymentMethod(),
            order.getStatus(),
            formattedDate,
            order.getSubtotal(),
            order.getVoucherCode(),
            order.getVoucherDiscount(),
            order.getShippingFee(),
            order.getVatFee(),
            order.getTotal(),
            order.getItems().stream().map(OrderItemDto::from).toList()
        );
    }
}
