package NexusTech.config;

import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import NexusTech.user.User;
import NexusTech.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminAccountSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@nexustech.vn}")
    private String adminEmail;

    @Value("${app.admin.password:admin123}")
    private String adminPassword;

    @Value("${app.admin.full-name:Quản trị viên NEXUS}")
    private String adminFullName;

    @Override
    public void run(ApplicationArguments args) {
        String normalizedEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresentOrElse(
            existing -> {
                if (!"ADMIN".equalsIgnoreCase(existing.getRole())) {
                    existing.setRole("ADMIN");
                    existing.setTier("ADMIN");
                    userRepository.save(existing);
                    log.info("Upgraded existing account {} to ADMIN role.", normalizedEmail);
                }
            },
            () -> {
                User admin = new User();
                admin.setFullName(adminFullName);
                admin.setEmail(normalizedEmail);
                admin.setPhone("0900000001");
                admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                admin.setRole("ADMIN");
                admin.setTier("ADMIN");
                userRepository.save(admin);
                log.info("Seeded default ADMIN account: {}", normalizedEmail);
            }
        );
    }
}
