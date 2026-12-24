package com.portfolio.service;

import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Blocks a client address after repeated failed logins within a fixed window. */
@Component
public class LoginRateLimiter {

    static final int MAX_FAILURES = 5;
    private static final long WINDOW_MILLIS = Duration.ofMinutes(15).toMillis();

    private record Attempts(int failures, long windowStart) {
        boolean expired(long now) {
            return now - windowStart >= WINDOW_MILLIS;
        }
    }

    private final Map<String, Attempts> attemptsByClient = new ConcurrentHashMap<>();

    public boolean isBlocked(String client) {
        Attempts attempts = attemptsByClient.get(client);
        return attempts != null
                && !attempts.expired(System.currentTimeMillis())
                && attempts.failures() >= MAX_FAILURES;
    }

    public void recordFailure(String client) {
        long now = System.currentTimeMillis();
        attemptsByClient.values().removeIf(attempts -> attempts.expired(now));
        attemptsByClient.merge(client, new Attempts(1, now),
                (current, first) -> new Attempts(current.failures() + 1, current.windowStart()));
    }

    public void reset(String client) {
        attemptsByClient.remove(client);
    }
}
