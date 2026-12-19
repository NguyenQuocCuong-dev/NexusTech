package NexusTech.security;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenBlacklistService {

    private static final String BLACKLIST_KEY_PREFIX = "nexustech::jwt:blacklist::";

    private final RedisTemplate<String, Object> redisTemplate;
    private final Map<String, Instant> fallbackBlacklist = new ConcurrentHashMap<>();

    public void blacklist(String jti, Duration ttl) {
        if (jti == null || jti.isBlank() || ttl == null || ttl.isZero() || ttl.isNegative()) {
            return;
        }
        try {
            redisTemplate.opsForValue().set(BLACKLIST_KEY_PREFIX + jti, "revoked", ttl);
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable when blacklisting JWT [jti={}]: {}. Using in-memory fallback.",
                jti, ex.getMessage());
            fallbackBlacklist.put(jti, Instant.now().plus(ttl));
        }
    }

    public boolean isBlacklisted(String jti) {
        if (jti == null || jti.isBlank()) {
            return false;
        }
        try {
            Boolean exists = redisTemplate.hasKey(BLACKLIST_KEY_PREFIX + jti);
            if (Boolean.TRUE.equals(exists)) {
                return true;
            }
        } catch (RuntimeException ex) {
            log.warn("Redis unavailable when checking JWT blacklist [jti={}]: {}. Checking in-memory fallback.",
                jti, ex.getMessage());
        }

        Instant expiresAt = fallbackBlacklist.get(jti);
        if (expiresAt == null) {
            return false;
        }
        if (Instant.now().isAfter(expiresAt)) {
            fallbackBlacklist.remove(jti);
            return false;
        }
        return true;
    }
}
