package com.sohel.ailms.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final String KNOWN_DEV_PLACEHOLDER =
            "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    @Value("${jwt.secret:}")
    private String secretKey;

    @Value("${jwt.expiration-minutes:1440}")
    private long expirationMinutes;

    private final Environment environment;
    private SecretKey signingKey;

    public JwtService(Environment environment) {
        this.environment = environment;
    }

    @PostConstruct
    public void init() {
        boolean isProd = environment != null && environment.acceptsProfiles(Profiles.of("prod"));
        String effectiveSecret = secretKey == null ? "" : secretKey.trim();

        if (effectiveSecret.isEmpty()) {
            if (isProd) {
                throw new IllegalStateException("JWT_SECRET must be configured in production profile and must not be empty.");
            }
            log.warn("jwt.secret is not set; using ephemeral dev-only fallback secret. Do NOT use in production.");
            effectiveSecret = KNOWN_DEV_PLACEHOLDER;
        }

        byte[] keyBytes = effectiveSecret.getBytes(StandardCharsets.UTF_8);

        if (isProd) {
            if (KNOWN_DEV_PLACEHOLDER.equals(effectiveSecret)) {
                throw new IllegalStateException("JWT_SECRET must not use the public placeholder value in production.");
            }
            if (keyBytes.length < 32) {
                throw new IllegalStateException("JWT_SECRET must be at least 32 bytes (256 bits) in production.");
            }
            this.signingKey = Keys.hmacShaKeyFor(keyBytes);
            return;
        }

        if (keyBytes.length < 32) {
            log.warn("jwt.secret is shorter than 32 bytes in non-prod environment; deriving 256-bit key via SHA-256.");
            try {
                byte[] hashed = MessageDigest.getInstance("SHA-256").digest(keyBytes);
                this.signingKey = Keys.hmacShaKeyFor(hashed);
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException("SHA-256 unavailable for JWT key derivation", e);
            }
        } else {
            this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        }
    }

    public String generateToken(Integer userId, String email, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("email", email);
        claims.put("role", role);
        return buildToken(claims, String.valueOf(userId), expirationMinutes);
    }

    public String buildToken(Map<String, Object> extraClaims, String subject, long expirationMinutes) {
        Instant now = Instant.now();
        Instant expiry = now.plus(expirationMinutes, ChronoUnit.MINUTES);

        return Jwts.builder()
                .claims(extraClaims)
                .subject(subject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public String extractUserId(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractAllClaims(token);
            Date expiration = claims.getExpiration();
            return expiration != null && expiration.after(new Date());
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }
}
