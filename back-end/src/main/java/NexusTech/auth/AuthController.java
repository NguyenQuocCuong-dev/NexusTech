package NexusTech.auth;

import java.time.Duration;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.auth.dto.AuthResponse;
import NexusTech.auth.dto.ChangePasswordRequest;
import NexusTech.auth.dto.LoginRequest;
import NexusTech.auth.dto.RegisterRequest;
import NexusTech.auth.dto.UpdateProfileRequest;
import NexusTech.auth.dto.UserResponse;
import NexusTech.common.ApiResponse;
import NexusTech.security.AuthPrincipal;
import NexusTech.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    public static final String REFRESH_COOKIE_NAME = "NEXUS_REFRESH_TOKEN";

    private final AuthService authService;
    private final JwtService jwtService;

    @GetMapping("/csrf")
    public ResponseEntity<ApiResponse<Map<String, String>>> csrf(CsrfToken csrfToken) {
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
            "token", csrfToken.getToken(),
            "headerName", csrfToken.getHeaderName(),
            "parameterName", csrfToken.getParameterName()
        )));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
        @Valid @RequestBody RegisterRequest request,
        HttpServletResponse servletResponse
    ) {
        AuthResponse response = authService.register(request);
        String refreshToken = authService.issueRefreshToken(response.user().id());
        addRefreshCookie(servletResponse, refreshToken);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Đăng ký tài khoản thành công", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
        @Valid @RequestBody LoginRequest request,
        HttpServletResponse servletResponse
    ) {
        AuthResponse response = authService.login(request);
        String refreshToken = authService.issueRefreshToken(response.user().id());
        addRefreshCookie(servletResponse, refreshToken);
        return ResponseEntity.ok(ApiResponse.ok("Đăng nhập thành công", response));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
        @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken,
        HttpServletResponse servletResponse
    ) {
        AuthService.AuthSession session = authService.refresh(refreshToken);
        addRefreshCookie(servletResponse, session.refreshToken());
        return ResponseEntity.ok(ApiResponse.ok("Làm mới phiên đăng nhập thành công", session.authResponse()));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
        @RequestHeader(name = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
        @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken,
        HttpServletResponse servletResponse
    ) {
        String accessToken = (authHeader != null && authHeader.startsWith("Bearer "))
            ? authHeader.substring(7).trim()
            : null;
        authService.logout(accessToken, refreshToken);
        clearRefreshCookie(servletResponse);
        return ResponseEntity.ok(ApiResponse.okMessage("Đăng xuất thành công"));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> me(@AuthenticationPrincipal AuthPrincipal principal) {
        UserResponse user = authService.getCurrentUser(principal.userId());
        return ResponseEntity.ok(ApiResponse.ok(user));
    }

    @PatchMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody UpdateProfileRequest request
    ) {
        UserResponse updated = authService.updateProfile(principal.userId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật thông tin tài khoản thành công", updated));
    }

    @PatchMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
        @AuthenticationPrincipal AuthPrincipal principal,
        @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(principal.userId(), request);
        return ResponseEntity.ok(ApiResponse.okMessage("Đổi mật khẩu thành công"));
    }

    private void addRefreshCookie(HttpServletResponse response, String refreshToken) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, refreshToken)
            .httpOnly(true)
            .secure(jwtService.isCookieSecure())
            .sameSite("Lax")
            .path("/api/v1/auth")
            .maxAge(Duration.ofMillis(jwtService.getRefreshExpirationMs()))
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, "")
            .httpOnly(true)
            .secure(jwtService.isCookieSecure())
            .sameSite("Lax")
            .path("/api/v1/auth")
            .maxAge(0)
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
