package com.sohel.ailms.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    @Test
    @DisplayName("Generates and validates JWT token in dev profile")
    void generateAndValidateToken_Success() {
        MockEnvironment env = new MockEnvironment().withProperty("spring.profiles.active", "dev");
        env.setActiveProfiles("dev");

        JwtService jwtService = new JwtService(env);
        ReflectionTestUtils.setField(jwtService, "secretKey", "super-strong-test-secret-with-more-than-32-bytes!");
        ReflectionTestUtils.setField(jwtService, "expirationMinutes", 60L);
        jwtService.init();

        String token = jwtService.generateToken(42, "dev@enterprise.com", "Admin");

        assertThat(jwtService.isTokenValid(token)).isTrue();
        assertThat(jwtService.extractUserId(token)).isEqualTo("42");
    }

    @Test
    @DisplayName("Rejects placeholder, blank, and weak JWT secrets in prod profile")
    void prodProfile_RejectsWeakOrPlaceholderSecrets() {
        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("prod");

        JwtService blankJwt = new JwtService(prodEnv);
        ReflectionTestUtils.setField(blankJwt, "secretKey", "");
        assertThatThrownBy(blankJwt::init)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("must be configured in production");

        JwtService placeholderJwt = new JwtService(prodEnv);
        ReflectionTestUtils.setField(placeholderJwt, "secretKey",
                "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        assertThatThrownBy(placeholderJwt::init)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("placeholder");

        JwtService shortJwt = new JwtService(prodEnv);
        ReflectionTestUtils.setField(shortJwt, "secretKey", "short-secret");
        assertThatThrownBy(shortJwt::init)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }
}
