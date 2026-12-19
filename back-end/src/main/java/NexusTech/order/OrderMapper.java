package NexusTech.order;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import NexusTech.order.dto.OrderResponse;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy")
        .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    @Mapping(target = "date", expression = "java(formatDate(order.getCreatedAt()))")
    OrderResponse toResponse(Order order);

    @Mapping(target = "id", expression = "java(item.getProductId() != null ? String.valueOf(item.getProductId()) : null)")
    @Mapping(target = "slug", source = "productSlug")
    @Mapping(target = "name", source = "productName")
    OrderResponse.OrderItemDto toItemDto(OrderItem item);

    default String formatDate(Instant createdAt) {
        return createdAt != null ? VN_DATE.format(createdAt) : "";
    }
}
