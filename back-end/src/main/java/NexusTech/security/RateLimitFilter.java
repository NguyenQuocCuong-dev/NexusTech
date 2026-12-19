package NexusTech.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {

    private static final String RATE_LIMIT_KEY_PREFIX = "nexustech::ratelimit::";
    private static final Duration WINDOW = Duration.ofMinutes(1);

    private final RateLimitProperties properties;
    private final RedisTemplate<String, Object> redisTemplate;

    private final Map<String, WindowCounter> fallbackCounters = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        if (!properties.isEnabled() || HttpMethod.OPTIONS.matches(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        if (!path.startsWith("/api/")) {
            filterChain.doFilter(request, response);
            return;
        }

        boolean isAuthEndpoint = "/api/v1/auth/login".equals(path) || "/api/v1/auth/register".equals(path);
        int limit = isAuthEndpoint
            ? properties.getAuthMaxRequestsPerMinute()
            : properties.getApiMaxRequestsPerMinute();
        String bucket = isAuthEndpoint ? "auth" : "api";
        String clientIp = extractClientIp(request);
        String key = RATE_LIMIT_KEY_PREFIX + bucket + "::" + clientIp;

        long currentCount = incrementCounter(key);
        long remaining = Math.max(0, limit - currentCount);

        response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(remaining));

        if (currentCount > limit) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", "60");
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            String body = """
                {"success":false,"message":"Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút.","timestamp":"%s"}
                """.formatted(Instant.now().toString()).trim();
            response.getWriter().write(body);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private long incrementCounter(String key) {
        try {
            Long count = redisTemplate.opsForValue().increment(key);
            if (count != null) {
                if (count == 1L) {
                    redisTemplate.expire(key, WINDOW);
                }
                return count;
            }
        } catch (RuntimeException ex) {
            log.debug("Redis unavailable for rate limiting [{}]: {}. Using in-memory fallback.", key, ex.getMessage());
        }

        long now = System.currentTimeMillis();
        WindowCounter counter = fallbackCounters.compute(key, (k, existing) -> {
            if (existing == null || now - existing.windowStartMs >= WINDOW.toMillis()) {
                return new WindowCounter(now, new AtomicInteger(1));
            }
            existing.count.incrementAndGet();
            return existing;
        });
        return counter.count.get();
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }

    private record WindowCounter(long windowStartMs, AtomicInteger count) {
    }
}
