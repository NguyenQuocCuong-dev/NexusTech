package NexusTech.order;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.common.ResourceNotFoundException;
import NexusTech.config.CacheNames;
import NexusTech.order.dto.CreateOrderRequest;
import NexusTech.order.dto.OrderResponse;
import NexusTech.product.ProductRepository;
import NexusTech.user.User;
import NexusTech.user.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderMapper orderMapper;

    @Transactional
    @Caching(evict = {
        @CacheEvict(cacheNames = CacheNames.PRODUCTS_LIST, allEntries = true),
        @CacheEvict(cacheNames = CacheNames.PRODUCT_DETAIL, allEntries = true),
        @CacheEvict(cacheNames = CacheNames.VOUCHERS_PUBLIC, allEntries = true)
    })
    public OrderResponse createOrder(Long userId, CreateOrderRequest req) {
        User user = userRepository.findById(userId).orElse(null);

        String code = (req.code() != null && !req.code().isBlank())
            ? req.code().trim()
            : generateOrderCode();
        if (orderRepository.findByCode(code).isPresent()) {
            code = generateOrderCode();
        }

        Order order = new Order();
        order.setCode(code);
        order.setUserId(userId);
        order.setCustomerName(
            firstNonBlank(req.customerName(), user != null ? user.getFullName() : null, "Khách hàng NEXUS")
        );
        order.setCustomerEmail(firstNonBlank(req.customerEmail(), user != null ? user.getEmail() : null, null));
        order.setCustomerPhone(firstNonBlank(req.customerPhone(), user != null ? user.getPhone() : null, null));
        order.setShippingAddress(req.shippingAddress());
        order.setPaymentMethod(firstNonBlank(req.paymentMethod(), "VietQR", "VietQR"));
        order.setStatus("Chờ xác nhận");

        long computedSubtotal = 0L;
        for (CreateOrderRequest.OrderItemInput input : req.items()) {
            int qty = input.qty() != null && input.qty() > 0 ? input.qty() : 1;
            long price = input.price() != null && input.price() >= 0 ? input.price() : 0L;
            computedSubtotal += price * qty;

            OrderItem item = new OrderItem();
            Long productId = parseProductId(input.id());
            item.setProductId(productId);
            item.setProductSlug(input.slug());
            item.setProductName(firstNonBlank(input.name(), "Sản phẩm NEXUS TECH", "Sản phẩm NEXUS TECH"));
            item.setVariant(input.variant());
            item.setQty(qty);
            item.setPrice(price);
            order.addItem(item);

            // Decrement real product stock in PostgreSQL when matched
            if (productId != null) {
                productRepository.findById(productId).ifPresent(product -> {
                    int nextStock = Math.max(0, (product.getStock() != null ? product.getStock() : 0) - qty);
                    product.setStock(nextStock);
                    productRepository.save(product);
                });
            }
        }

        long subtotal = req.subtotal() != null && req.subtotal() > 0 ? req.subtotal() : computedSubtotal;
        long voucherDiscount = req.voucherDiscount() != null && req.voucherDiscount() > 0 ? req.voucherDiscount() : 0L;
        long shippingFee = req.shippingFee() != null && req.shippingFee() >= 0 ? req.shippingFee() : 0L;
        long vatFee = req.vatFee() != null && req.vatFee() >= 0 ? req.vatFee() : 0L;
        long total = req.total() != null && req.total() >= 0
            ? req.total()
            : Math.max(0L, subtotal - voucherDiscount + shippingFee + vatFee);

        order.setSubtotal(subtotal);
        order.setVoucherCode(voucherDiscount > 0 ? req.voucherCode() : null);
        order.setVoucherDiscount(voucherDiscount);
        order.setShippingFee(shippingFee);
        order.setVatFee(vatFee);
        order.setTotal(total);

        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(orderMapper::toResponse)
            .toList();
    }

    @Transactional
    public OrderResponse cancelMyOrder(Long userId, String code) {
        Order order = orderRepository.findByCode(code)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng #" + code));
        if (order.getUserId() != null && !order.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Bạn không có quyền hủy đơn hàng này.");
        }
        order.setStatus("Đã hủy");
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(orderMapper::toResponse)
            .toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(String code, String status) {
        Order order = orderRepository.findByCode(code)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng #" + code));
        order.setStatus(status.trim());
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private Long parseProductId(String rawId) {
        if (rawId != null && rawId.matches("\\d+")) {
            try {
                return Long.parseLong(rawId);
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    private String generateOrderCode() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        return "NX-" + datePart + "-" + rand;
    }

    private String firstNonBlank(String a, String b, String fallback) {
        if (a != null && !a.isBlank()) return a.trim();
        if (b != null && !b.isBlank()) return b.trim();
        return fallback;
    }
}
