package NexusTech.security;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Getter;
import lombok.Setter;

@Component
@ConfigurationProperties(prefix = "app.security.rate-limit")
@Getter
@Setter
public class RateLimitProperties {

    private boolean enabled = true;
    private int authMaxRequestsPerMinute = 10;
    private int apiMaxRequestsPerMinute = 120;
}
