package com.portfolio.service;

import com.portfolio.model.User;
import com.portfolio.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final String ADMIN_ROLE = "ROLE_ADMIN";

    public record TokenSession(String username, String role, Instant expiresAt) {
        boolean isExpired() {
            return !Instant.now().isBefore(expiresAt);
        }
    }

    private final UserRepository userRepository;
    private final String adminUsername;
    private final String adminPassword;
    private final Duration sessionTtl;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final Map<String, TokenSession> activeSessions = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       @Value("${app.admin.username}") String adminUsername,
                       @Value("${app.admin.password}") String adminPassword,
                       @Value("${app.admin.session-ttl}") Duration sessionTtl) {
        this.userRepository = userRepository;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
        this.sessionTtl = sessionTtl;
    }

    /**
     * ADMIN_PASSWORD, when set, always wins. Without it an existing account keeps its
     * password, and a new account gets a random one that is logged once.
     */
    @PostConstruct
    public void initAdminUser() {
        User admin = userRepository.findByUsername(adminUsername).orElse(null);

        if (admin == null) {
            String initialPassword = adminPassword;
            if (initialPassword.isBlank()) {
                initialPassword = randomToken(12);
                log.warn("ADMIN_PASSWORD is not set. Generated password for '{}': {}", adminUsername, initialPassword);
            }
            userRepository.save(new User(adminUsername, passwordEncoder.encode(initialPassword), ADMIN_ROLE));
            return;
        }

        boolean hashed = admin.getPassword().startsWith("$2");
        if (!adminPassword.isBlank()) {
            if (!hashed || !passwordEncoder.matches(adminPassword, admin.getPassword())) {
                admin.setPassword(passwordEncoder.encode(adminPassword));
                userRepository.save(admin);
            }
        } else if (!hashed) {
            admin.setPassword(passwordEncoder.encode(admin.getPassword()));
            userRepository.save(admin);
            log.warn("Admin password was stored in plain text and has been hashed. Set ADMIN_PASSWORD to change it.");
        }
    }

    /** There is a single admin account, so signing in needs only its password. */
    public Optional<String> authenticate(String password) {
        User user = userRepository.findByUsername(adminUsername).orElseThrow();
        if (!passwordEncoder.matches(password, user.getPassword())) return Optional.empty();

        activeSessions.values().removeIf(TokenSession::isExpired);
        String token = randomToken(32);
        activeSessions.put(token,
                new TokenSession(user.getUsername(), user.getRole(), Instant.now().plus(sessionTtl)));
        return Optional.of(token);
    }

    public boolean validateAdminToken(String token) {
        return getSession(token).filter(session -> ADMIN_ROLE.equals(session.role())).isPresent();
    }

    public Optional<TokenSession> getSession(String token) {
        if (token == null) return Optional.empty();
        return Optional.ofNullable(activeSessions.get(token)).filter(session -> !session.isExpired());
    }

    public void invalidateToken(String token) {
        if (token != null) activeSessions.remove(token);
    }

    public static String extractBearerToken(String header) {
        return header != null && header.startsWith("Bearer ") ? header.substring(7).trim() : null;
    }

    private String randomToken(int byteCount) {
        byte[] bytes = new byte[byteCount];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
