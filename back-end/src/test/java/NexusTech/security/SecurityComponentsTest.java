package NexusTech.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Duration;

import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import NexusTech.user.User;
import io.jsonwebtoken.Claims;

class SecurityComponentsTest {

    @Test
    void jwtServiceShouldDistinguishAccessAndRefreshTokensWithJti() {
        JwtProperties props = new JwtProperties();
        JwtService jwtService = new JwtService(props);

        User user = new User();
        user.setId(42L);
        user.setEmail("member@nexustech.vn");
        user.setFullName("Nguyen Van A");
        user.setRole("CUSTOMER");

        String accessToken = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        Claims accessClaims = jwtService.parseClaims(accessToken);
        Claims refreshClaims = jwtService.parseClaims(refreshToken);

        assertThat(accessClaims.getId()).isNotBlank();
        assertThat(refreshClaims.getId()).isNotBlank();
        assertThat(accessClaims.getId()).isNotEqualTo(refreshClaims.getId());

        assertThat(jwtService.isAccessToken(accessClaims)).isTrue();
        assertThat(jwtService.isRefreshToken(accessClaims)).isFalse();

        assertThat(jwtService.isRefreshToken(refreshClaims)).isTrue();
        assertThat(jwtService.isAccessToken(refreshClaims)).isFalse();

        assertThat(jwtService.getRemainingTtl(accessClaims)).isGreaterThan(Duration.ZERO);
    }

    @Test
    @SuppressWarnings("unchecked")
    void tokenBlacklistShouldFallbackGracefullyWhenRedisUnavailable() {
        RedisTemplate<String, Object> brokenRedis = mock(RedisTemplate.class);
        when(brokenRedis.opsForValue()).thenThrow(new RuntimeException("Redis down"));
        when(brokenRedis.hasKey(anyString())).thenThrow(new RuntimeException("Redis down"));

        TokenBlacklistService blacklistService = new TokenBlacklistService(brokenRedis);

        blacklistService.blacklist("jti-123", Duration.ofMinutes(5));
        assertThat(blacklistService.isBlacklisted("jti-123")).isTrue();
        assertThat(blacklistService.isBlacklisted("jti-other")).isFalse();
    }

    @Test
    @SuppressWarnings("unchecked")
    void rateLimitFilterShouldBlockRequestsBeyondThreshold() throws Exception {
        RedisTemplate<String, Object> brokenRedis = mock(RedisTemplate.class);
        when(brokenRedis.opsForValue()).thenThrow(new RuntimeException("Redis down"));

        RateLimitProperties props = new RateLimitProperties();
        props.setEnabled(true);
        props.setAuthMaxRequestsPerMinute(2);

        RateLimitFilter filter = new RateLimitFilter(props, brokenRedis);

        for (int i = 1; i <= 2; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/v1/auth/login");
            req.setRemoteAddr("10.0.0.1");
            MockHttpServletResponse res = new MockHttpServletResponse();
            filter.doFilter(req, res, new MockFilterChain());
            assertThat(res.getStatus()).isEqualTo(200);
            assertThat(res.getHeader("X-RateLimit-Limit")).isEqualTo("2");
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        blockedReq.setRemoteAddr("10.0.0.1");
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        filter.doFilter(blockedReq, blockedRes, new MockFilterChain());

        assertThat(blockedRes.getStatus()).isEqualTo(429);
        assertThat(blockedRes.getHeader("Retry-After")).isEqualTo("60");
        assertThat(blockedRes.getContentAsString()).contains("\"success\":false");
    }
}
