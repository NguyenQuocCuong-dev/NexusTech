package NexusTech.cart;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import NexusTech.cart.dto.CartItemDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private static final String CART_KEY_PREFIX = "nexustech::cart::user::";
    private static final Duration CART_TTL = Duration.ofDays(30);

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<Long, List<CartItemDto>> fallbackCarts = new ConcurrentHashMap<>();

    @SuppressWarnings("unchecked")
    public List<CartItemDto> getCart(Long userId) {
        if (userId == null) {
            return List.of();
        }
        String key = CART_KEY_PREFIX + userId;
        try {
            Object raw = redisTemplate.opsForValue().get(key);
            if (raw instanceof List<?> list) {
                return new ArrayList<>((List<CartItemDto>) list);
            }
            return List.of();
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable when reading cart [userId={}]: {}. Using in-memory fallback.",
                userId, ex.getMessage());
            return new ArrayList<>(fallbackCarts.getOrDefault(userId, List.of()));
        }
    }

    public List<CartItemDto> saveCart(Long userId, List<CartItemDto> items) {
        if (userId == null) {
            return List.of();
        }
        List<CartItemDto> sanitized = items == null
            ? new ArrayList<>()
            : new ArrayList<>(items.stream()
                .filter(item -> item != null && item.name() != null && !item.name().isBlank())
                .map(item -> new CartItemDto(
                    item.id() != null ? item.id() : "",
                    item.name().trim(),
                    item.variant() != null ? item.variant().trim() : "",
                    Math.max(0L, item.price()),
                    Math.max(0L, item.originalPrice()),
                    Math.max(1, item.qty()),
                    item.selected()
                ))
                .toList());

        String key = CART_KEY_PREFIX + userId;
        try {
            if (sanitized.isEmpty()) {
                redisTemplate.delete(key);
            } else {
                redisTemplate.opsForValue().set(key, sanitized, CART_TTL);
            }
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable when saving cart [userId={}]: {}. Using in-memory fallback.",
                userId, ex.getMessage());
            fallbackCarts.put(userId, sanitized);
        }
        return sanitized;
    }

    public void clearCart(Long userId) {
        if (userId == null) {
            return;
        }
        String key = CART_KEY_PREFIX + userId;
        try {
            redisTemplate.delete(key);
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable when clearing cart [userId={}]: {}. Clearing in-memory fallback.",
                userId, ex.getMessage());
        }
        fallbackCarts.remove(userId);
    }
}
