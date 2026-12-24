package com.portfolio.controller;

import com.portfolio.model.ApiResponse;
import com.portfolio.service.AuthService;
import com.portfolio.service.LoginRateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final LoginRateLimiter rateLimiter;

    public AuthController(AuthService authService, LoginRateLimiter rateLimiter) {
        this.authService = authService;
        this.rateLimiter = rateLimiter;
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(@Valid @RequestBody LoginRequest request,
                                                                  HttpServletRequest http) {
        String client = http.getRemoteAddr();
        if (rateLimiter.isBlocked(client)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.error("Too many failed attempts. Try again in 15 minutes."));
        }

        String token = authService.authenticate(request.username(), request.password()).orElse(null);
        if (token == null) {
            rateLimiter.recordFailure(client);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Incorrect username or password."));
        }

        rateLimiter.reset(client);
        return ResponseEntity.ok(ApiResponse.ok("Signed in",
                Map.of("token", token, "username", request.username(), "role", "ROLE_ADMIN")));
    }

    @GetMapping("/verify")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verify(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        return authService.getSession(AuthService.extractBearerToken(authHeader))
                .map(session -> ResponseEntity.ok(ApiResponse.ok("Session is valid",
                        Map.<String, Object>of("username", session.username(), "role", session.role(), "valid", true))))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Invalid or expired session token")));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.invalidateToken(AuthService.extractBearerToken(authHeader));
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", "Session ended"));
    }
}
