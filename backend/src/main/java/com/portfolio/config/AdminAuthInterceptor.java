package com.portfolio.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.model.ApiResponse;
import com.portfolio.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsUtils;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;

/** Rejects any /api/admin request that does not carry a valid admin session token. */
@Component
public class AdminAuthInterceptor implements HandlerInterceptor {

    private final AuthService authService;
    private final ObjectMapper objectMapper;

    public AdminAuthInterceptor(AuthService authService, ObjectMapper objectMapper) {
        this.authService = authService;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        if (CorsUtils.isPreFlightRequest(request)) return true;

        String token = AuthService.extractBearerToken(request.getHeader(HttpHeaders.AUTHORIZATION));
        if (authService.validateAdminToken(token)) return true;

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(),
                ApiResponse.error("Your session is missing or has expired. Please sign in."));
        return false;
    }
}
