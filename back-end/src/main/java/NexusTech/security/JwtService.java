package NexusTech.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import NexusTech.user.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    public static final String TOKEN_TYPE_ACCESS = "access";
    public static final String TOKEN_TYPE_REFRESH = "refresh";

    private final JwtProperties jwtProperties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
        this.signingKey = buildSigningKey(jwtProperties.getSecret());
    }

    private SecretKey buildSigningKey(String secret) {
        try {
            byte[] decoded = Decoders.BASE64.decode(secret);
            if (decoded.length >= 32) {
                return Keys.hmacShaKeyFor(decoded);
            }
        } catch (IllegalArgumentException ignored) {
            // Fallback to UTF-8 bytes if secret is not Base64
        }
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(User user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + jwtProperties.getExpirationMs());
        String subject = user.getEmail() != null ? user.getEmail() : user.getPhone();

        return Jwts.builder()
            .id(UUID.randomUUID().toString())
            .subject(subject)
            .claim("uid", user.getId())
            .claim("role", user.getRole())
            .claim("name", user.getFullName())
            .claim("type", TOKEN_TYPE_ACCESS)
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public String generateRefreshToken(User user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + jwtProperties.getRefreshExpirationMs());
        String subject = user.getEmail() != null ? user.getEmail() : user.getPhone();

        return Jwts.builder()
            .id(UUID.randomUUID().toString())
            .subject(subject)
            .claim("uid", user.getId())
            .claim("type", TOKEN_TYPE_REFRESH)
            .issuedAt(now)
            .expiration(expiry)
            .signWith(signingKey)
            .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public boolean isAccessToken(Claims claims) {
        String type = claims.get("type", String.class);
        return type == null || TOKEN_TYPE_ACCESS.equals(type);
    }

    public boolean isRefreshToken(Claims claims) {
        return TOKEN_TYPE_REFRESH.equals(claims.get("type", String.class));
    }

    public Duration getRemainingTtl(Claims claims) {
        Date expiration = claims.getExpiration();
        if (expiration == null) {
            return Duration.ZERO;
        }
        long remainingMs = expiration.getTime() - System.currentTimeMillis();
        return remainingMs > 0 ? Duration.ofMillis(remainingMs) : Duration.ZERO;
    }

    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }

    public long getExpirationMs() {
        return jwtProperties.getExpirationMs();
    }

    public long getRefreshExpirationMs() {
        return jwtProperties.getRefreshExpirationMs();
    }

    public boolean isCookieSecure() {
        return jwtProperties.isCookieSecure();
    }
}
