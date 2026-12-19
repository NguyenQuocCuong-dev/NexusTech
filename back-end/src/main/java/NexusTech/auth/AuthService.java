package NexusTech.auth;

import java.util.Locale;
import java.util.Optional;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.auth.dto.AuthResponse;
import NexusTech.auth.dto.ChangePasswordRequest;
import NexusTech.auth.dto.LoginRequest;
import NexusTech.auth.dto.RegisterRequest;
import NexusTech.auth.dto.UpdateProfileRequest;
import NexusTech.auth.dto.UserResponse;
import NexusTech.common.ConflictException;
import NexusTech.common.ResourceNotFoundException;
import NexusTech.security.JwtService;
import NexusTech.security.TokenBlacklistService;
import NexusTech.user.User;
import NexusTech.user.UserMapper;
import NexusTech.user.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenBlacklistService tokenBlacklistService;
    private final UserMapper userMapper;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        String phone = normalizePhone(request.phone());

        if (email == null && phone == null && request.identifier() != null && !request.identifier().isBlank()) {
            String raw = request.identifier().trim();
            if (raw.contains("@")) {
                email = normalizeEmail(raw);
            } else {
                phone = normalizePhone(raw);
            }
        }

        if (email == null && phone == null) {
            throw new IllegalArgumentException("Vui lòng nhập Email hoặc Số điện thoại hợp lệ.");
        }

        if (email != null && !isValidEmail(email)) {
            throw new IllegalArgumentException("Định dạng email không hợp lệ.");
        }

        if (phone != null && !isValidPhone(phone)) {
            throw new IllegalArgumentException("Số điện thoại không hợp lệ (cần từ 9 đến 15 chữ số).");
        }

        if (email != null && userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email này đã được đăng ký.");
        }

        if (phone != null && userRepository.existsByPhone(phone)) {
            throw new ConflictException("Số điện thoại này đã được đăng ký.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole("CUSTOMER");
        user.setTier("NEXUS MEMBER");

        User saved = userRepository.save(user);
        return buildAuthResponse(saved);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String raw = request.identifier().trim();
        Optional<User> userOpt;

        if (raw.contains("@")) {
            userOpt = userRepository.findByEmailIgnoreCase(raw.toLowerCase(Locale.ROOT));
        } else {
            String phone = normalizePhone(raw);
            userOpt = phone != null ? userRepository.findByPhone(phone) : Optional.empty();
        }

        User user = userOpt.orElseThrow(() ->
            new BadCredentialsException("Email/Số điện thoại hoặc mật khẩu không chính xác.")
        );

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Email/Số điện thoại hoặc mật khẩu không chính xác.");
        }

        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));
        return userMapper.toUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));

        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }

        if (request.phone() != null) {
            String phone = normalizePhone(request.phone());
            if (phone != null) {
                if (!isValidPhone(phone)) {
                    throw new IllegalArgumentException("Số điện thoại không hợp lệ (cần từ 9 đến 15 chữ số).");
                }
                userRepository.findByPhone(phone).ifPresent(other -> {
                    if (!other.getId().equals(user.getId())) {
                        throw new ConflictException("Số điện thoại này đã được tài khoản khác sử dụng.");
                    }
                });
                user.setPhone(phone);
            }
        }

        if (request.email() != null && !request.email().isBlank()) {
            String email = normalizeEmail(request.email());
            if (email != null) {
                if (!isValidEmail(email)) {
                    throw new IllegalArgumentException("Định dạng email không hợp lệ.");
                }
                userRepository.findByEmailIgnoreCase(email).ifPresent(other -> {
                    if (!other.getId().equals(user.getId())) {
                        throw new ConflictException("Email này đã được tài khoản khác sử dụng.");
                    }
                });
                user.setEmail(email);
            }
        }

        return userMapper.toUserResponse(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public String issueRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));
        return jwtService.generateRefreshToken(user);
    }

    @Transactional(readOnly = true)
    public AuthSession refresh(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new BadCredentialsException("Thiếu refresh token. Vui lòng đăng nhập lại.");
        }
        try {
            Claims claims = jwtService.parseClaims(refreshToken);
            if (!jwtService.isRefreshToken(claims) || tokenBlacklistService.isBlacklisted(claims.getId())) {
                throw new BadCredentialsException("Refresh token không hợp lệ hoặc đã bị thu hồi.");
            }
            Long userId = claims.get("uid", Long.class);
            if (userId == null) {
                throw new BadCredentialsException("Refresh token không hợp lệ.");
            }
            User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadCredentialsException("Tài khoản không tồn tại."));

            // Rotate refresh token: thu hồi refresh token cũ
            tokenBlacklistService.blacklist(claims.getId(), jwtService.getRemainingTtl(claims));

            AuthResponse authResponse = buildAuthResponse(user);
            String newRefreshToken = jwtService.generateRefreshToken(user);
            return new AuthSession(authResponse, newRefreshToken);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BadCredentialsException("Refresh token đã hết hạn hoặc không hợp lệ.");
        }
    }

    public void logout(String rawAccessToken, String rawRefreshToken) {
        revokeTokenQuietly(rawAccessToken);
        revokeTokenQuietly(rawRefreshToken);
    }

    private void revokeTokenQuietly(String token) {
        if (token == null || token.isBlank()) {
            return;
        }
        try {
            Claims claims = jwtService.parseClaims(token);
            tokenBlacklistService.blacklist(claims.getId(), jwtService.getRemainingTtl(claims));
        } catch (JwtException | IllegalArgumentException ignored) {
            // Token đã hết hạn hoặc sai định dạng -> bỏ qua
        }
    }

    public record AuthSession(AuthResponse authResponse, String refreshToken) {
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), userMapper.toUserResponse(user));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) return null;
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) return null;
        String digits = phone.replaceAll("[^0-9+]", "");
        return digits.isEmpty() ? null : digits;
    }

    private boolean isValidEmail(String email) {
        return email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    }

    private boolean isValidPhone(String phone) {
        String digitsOnly = phone.replaceAll("[^0-9]", "");
        return digitsOnly.length() >= 9 && digitsOnly.length() <= 15;
    }
}
