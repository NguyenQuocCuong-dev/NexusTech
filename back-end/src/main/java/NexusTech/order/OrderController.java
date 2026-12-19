package NexusTech.order;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.common.ApiResponse;
import NexusTech.order.dto.CreateOrderRequest;
import NexusTech.order.dto.OrderResponse;
import NexusTech.order.dto.UpdateOrderStatusRequest;
import NexusTech.security.AuthPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody CreateOrderRequest request
    ) {
        OrderResponse created = orderService.createOrder(principal.userId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Đặt hàng thành công", created));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> listMyOrders(
        @AuthenticationPrincipal AuthPrincipal principal
    ) {
        List<OrderResponse> orders = orderService.listMyOrders(principal.userId());
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    @PatchMapping("/orders/{code}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelMyOrder(
        @AuthenticationPrincipal AuthPrincipal principal,
        @PathVariable String code
    ) {
        OrderResponse updated = orderService.cancelMyOrder(principal.userId(), code);
        return ResponseEntity.ok(ApiResponse.ok("Đã hủy đơn hàng", updated));
    }

    @GetMapping("/admin/orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> listAllOrders() {
        List<OrderResponse> orders = orderService.listAllOrders();
        return ResponseEntity.ok(ApiResponse.ok(orders));
    }

    @PatchMapping("/admin/orders/{code}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
        @PathVariable String code,
        @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        OrderResponse updated = orderService.updateOrderStatus(code, request.status());
        return ResponseEntity.ok(ApiResponse.ok("Đã cập nhật trạng thái đơn hàng", updated));
    }
}
