package NexusTech.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class RestAccessDeniedHandler implements AccessDeniedHandler {

    @Override
    public void handle(
        HttpServletRequest request,
        HttpServletResponse response,
        AccessDeniedException accessDeniedException
    ) throws IOException {
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        String message = accessDeniedException instanceof CsrfException
            ? "CSRF token không hợp lệ hoặc bị thiếu. Vui lòng tải lại trang và thử lại."
            : "Bạn không có quyền thực hiện thao tác này.";

        String body = """
            {"success":false,"message":"%s","timestamp":"%s"}
            """.formatted(message, Instant.now().toString()).trim();
        response.getWriter().write(body);
    }
}
