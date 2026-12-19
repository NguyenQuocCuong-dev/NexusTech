package NexusTech.security;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Getter;
import lombok.Setter;

@Component
@ConfigurationProperties(prefix = "app.jwt")
@Getter
@Setter
public class JwtProperties {

    private String secret = "bmV4dXMtdGVjaC1kZXYtandrLXNlY3JldC1rZXktMjAyNi1wbGVhc2UtY2hhbmdlLWluLXByb2Q=";
    private long expirationMs = 86_400_000L; // 24 giờ
    private long refreshExpirationMs = 604_800_000L; // 7 ngày
    private boolean cookieSecure = false; // Đặt true khi deploy HTTPS
}
