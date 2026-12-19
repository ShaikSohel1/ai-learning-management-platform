package com.sohel.ailms.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory sliding-window rate limiter protecting authentication and AI/upload endpoints
 * against brute-force attacks and runaway resource consumption.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;
    private static final int MAX_BUCKETS = 10_000;

    private final ObjectMapper objectMapper;
    private final boolean enabled;
    private final int authMaxRequestsPerMinute;
    private final int aiMaxRequestsPerMinute;

    private final ConcurrentHashMap<String, Deque<Long>> requestBuckets = new ConcurrentHashMap<>();

    public RateLimitFilter(
            ObjectMapper objectMapper,
            @Value("${rate-limit.enabled:true}") boolean enabled,
            @Value("${rate-limit.auth-per-minute:20}") int authMaxRequestsPerMinute,
            @Value("${rate-limit.ai-per-minute:60}") int aiMaxRequestsPerMinute
    ) {
        this.objectMapper = objectMapper;
        this.enabled = enabled;
        this.authMaxRequestsPerMinute = authMaxRequestsPerMinute;
        this.aiMaxRequestsPerMinute = aiMaxRequestsPerMinute;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        if (!enabled || "OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String uri = request.getRequestURI();
        RateCategory category = classify(uri);
        if (category == null) {
            filterChain.doFilter(request, response);
            return;
        }

        int limit = category == RateCategory.AUTH ? authMaxRequestsPerMinute : aiMaxRequestsPerMinute;
        String clientKey = category.name() + ":" + resolveClientIp(request);
        long now = System.currentTimeMillis();

        if (requestBuckets.size() > MAX_BUCKETS) {
            cleanupExpired(now);
        }

        Deque<Long> timestamps = requestBuckets.computeIfAbsent(clientKey, k -> new ArrayDeque<>());
        boolean allowed;
        long retryAfterSeconds = 1L;

        synchronized (timestamps) {
            long cutoff = now - WINDOW_MS;
            while (!timestamps.isEmpty() && timestamps.peekFirst() <= cutoff) {
                timestamps.pollFirst();
            }

            if (timestamps.size() >= limit) {
                Long oldest = timestamps.peekFirst();
                long waitMs = oldest != null ? Math.max(1000L, (oldest + WINDOW_MS) - now) : WINDOW_MS;
                retryAfterSeconds = (long) Math.ceil(waitMs / 1000.0);
                allowed = false;
            } else {
                timestamps.addLast(now);
                allowed = true;
            }
        }

        if (!allowed) {
            response.setStatus(429);
            response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            Map<String, Object> body = Map.of(
                    "timestamp", Instant.now().toString(),
                    "status", 429,
                    "error", "Too Many Requests",
                    "message", "Rate limit exceeded. Please retry in " + retryAfterSeconds + " seconds.",
                    "path", uri
            );
            objectMapper.writeValue(response.getOutputStream(), body);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private RateCategory classify(String uri) {
        if (uri == null) {
            return null;
        }
        if (uri.startsWith("/auth/login") || uri.startsWith("/api/auth/login")
                || uri.startsWith("/auth/register") || uri.startsWith("/api/auth/register")
                || uri.startsWith("/auth/forgot-password") || uri.startsWith("/api/auth/forgot-password")
                || uri.startsWith("/auth/reset-password") || uri.startsWith("/api/auth/reset-password")) {
            return RateCategory.AUTH;
        }
        if (uri.startsWith("/ai/") || uri.startsWith("/api/ai/")
                || uri.startsWith("/agents/") || uri.startsWith("/api/agents/")
                || uri.startsWith("/knowledge/upload") || uri.startsWith("/api/knowledge/upload")
                || uri.startsWith("/knowledge/ask") || uri.startsWith("/api/knowledge/ask")) {
            return RateCategory.AI;
        }
        return null;
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }

    private void cleanupExpired(long now) {
        long cutoff = now - WINDOW_MS;
        requestBuckets.entrySet().removeIf(entry -> {
            Deque<Long> q = entry.getValue();
            synchronized (q) {
                while (!q.isEmpty() && q.peekFirst() <= cutoff) {
                    q.pollFirst();
                }
                return q.isEmpty();
            }
        });
    }

    private enum RateCategory {
        AUTH, AI
    }
}
