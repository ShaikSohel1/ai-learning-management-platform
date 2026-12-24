package com.sohel.ailms.service;

import com.sohel.ailms.dto.auth.AuthResponse;
import com.sohel.ailms.dto.auth.LoginRequest;
import com.sohel.ailms.dto.auth.MessageResponse;
import com.sohel.ailms.dto.auth.RegisterRequest;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.ConflictException;
import com.sohel.ailms.exception.UnauthorizedException;
import com.sohel.ailms.repository.PasswordResetTokenRepository;
import com.sohel.ailms.repository.UserRepository;
import com.sohel.ailms.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordResetTokenRepository resetTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1)
                .email("learner@ailms.com")
                .name("Alex Learner")
                .password("encoded_password")
                .role("User")
                .department("Engineering")
                .emailVerified(true)
                .build();
    }

    @Test
    @DisplayName("Should successfully register a new user")
    void register_Success() {
        RegisterRequest request = RegisterRequest.builder()
                .email("learner@ailms.com")
                .password("Password123!")
                .name("Alex Learner")
                .department("Engineering")
                .build();

        when(userRepository.existsByEmail("learner@ailms.com")).thenReturn(false);
        when(passwordEncoder.encode("Password123!")).thenReturn("encoded_password");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);

        MessageResponse response = authService.registerUser(request);

        assertThat(response).isNotNull();
        assertThat(response.getSuccess()).isTrue();
        assertThat(response.getEmail()).isEqualTo("learner@ailms.com");

        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Should throw ConflictException when email is already registered")
    void register_DuplicateEmail_ThrowsConflict() {
        RegisterRequest request = RegisterRequest.builder()
                .email("learner@ailms.com")
                .password("Password123!")
                .name("Alex Learner")
                .build();

        when(userRepository.existsByEmail("learner@ailms.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.registerUser(request))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Email already registered");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should successfully authenticate and return token on valid login")
    void login_Success() {
        LoginRequest request = LoginRequest.builder()
                .email("learner@ailms.com")
                .password("Password123!")
                .build();

        when(userRepository.findByEmail("learner@ailms.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("Password123!", "encoded_password")).thenReturn(true);
        when(jwtService.generateToken(any(), any(), any())).thenReturn("jwt_access_token_sample");

        AuthResponse response = authService.loginUser(request);

        assertThat(response).isNotNull();
        assertThat(response.getAccessToken()).isEqualTo("jwt_access_token_sample");
        assertThat(response.getTokenType()).isEqualTo("bearer");
    }

    @Test
    @DisplayName("Should throw UnauthorizedException when login credentials are invalid")
    void login_InvalidCredentials_ThrowsException() {
        LoginRequest request = LoginRequest.builder()
                .email("learner@ailms.com")
                .password("WrongPassword")
                .build();

        when(userRepository.findByEmail("learner@ailms.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("WrongPassword", "encoded_password")).thenReturn(false);

        assertThatThrownBy(() -> authService.loginUser(request))
                .isInstanceOf(UnauthorizedException.class);
    }
}
