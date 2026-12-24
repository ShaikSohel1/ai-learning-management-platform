package com.sohel.ailms.service;

import com.sohel.ailms.dto.auth.*;
import com.sohel.ailms.entity.PasswordResetToken;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.exception.BadRequestException;
import com.sohel.ailms.exception.ConflictException;
import com.sohel.ailms.exception.EmailNotVerifiedException;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.exception.UnauthorizedException;
import com.sohel.ailms.repository.PasswordResetTokenRepository;
import com.sohel.ailms.repository.UserRepository;
import com.sohel.ailms.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    public static final String DEMO_EMAIL = "demo@tracepath.app";
    private static final Pattern PASSWORD_POLICY_PATTERN =
            Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9]).{8,}$");

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public MessageResponse registerUser(RegisterRequest request) {
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email already registered");
        }

        validatePasswordPolicy(request.getPassword());

        String verificationToken = UUID.randomUUID().toString();
        Instant verificationExpiry = Instant.now().plus(24, ChronoUnit.HOURS);

        User newUser = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role("User")
                .department(request.getDepartment())
                .designation(request.getDesignation())
                .emailVerified(false)
                .verificationToken(verificationToken)
                .verificationTokenExpiry(verificationExpiry)
                .build();

        User saved = userRepository.save(newUser);
        emailService.sendVerificationEmail(saved.getEmail(), saved.getName(), verificationToken);
        log.info("User registered successfully (pending email verification): id={}, email={}", saved.getId(), saved.getEmail());

        return MessageResponse.builder()
                .success(true)
                .message("Account created. Please check your email to verify your account.")
                .id(saved.getId())
                .email(saved.getEmail())
                .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException("Please verify your email before logging in.", user.getEmail());
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        log.info("User logged in successfully: id={}, email={}", user.getId(), user.getEmail());

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("bearer")
                .build();
    }

    @Transactional
    public AuthResponse demoLogin() {
        User demoUser = userRepository.findByEmail(DEMO_EMAIL)
                .orElseGet(() -> userRepository.save(User.builder()
                        .name("Demo Learner")
                        .email(DEMO_EMAIL)
                        .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                        .role("User")
                        .department("Engineering")
                        .designation("Recruiter Preview")
                        .emailVerified(true)
                        .build()));

        if (!demoUser.isEmailVerified()) {
            demoUser.setEmailVerified(true);
            demoUser = userRepository.save(demoUser);
        }

        String token = jwtService.generateToken(demoUser.getId(), demoUser.getEmail(), demoUser.getRole());
        log.info("Demo workspace login issued: id={}, email={}", demoUser.getId(), demoUser.getEmail());

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("bearer")
                .build();
    }

    @Transactional
    public MessageResponse verifyEmail(String token) {
        if (token == null || token.isBlank()) {
            throw new BadRequestException("Invalid verification link.");
        }

        User user = userRepository.findByVerificationToken(token.trim())
                .orElseThrow(() -> new BadRequestException("Invalid verification link."));

        if (user.getVerificationTokenExpiry() == null || user.getVerificationTokenExpiry().isBefore(Instant.now())) {
            throw new BadRequestException("This verification link has expired. Please request a new one.");
        }

        user.setEmailVerified(true);
        user.setVerificationToken(null);
        user.setVerificationTokenExpiry(null);
        userRepository.save(user);

        log.info("Email verified successfully for userId={}, email={}", user.getId(), user.getEmail());

        return MessageResponse.builder()
                .success(true)
                .message("Email verified successfully. You can now log in.")
                .email(user.getEmail())
                .build();
    }

    @Transactional
    public MessageResponse resendVerificationEmail(String email) {
        String normalizedEmail = email == null ? "" : email.toLowerCase().trim();
        var optionalUser = userRepository.findByEmail(normalizedEmail);

        if (optionalUser.isEmpty()) {
            return MessageResponse.builder()
                    .success(true)
                    .message("If an account exists for that email, a verification link has been sent.")
                    .build();
        }

        User user = optionalUser.get();
        if (user.isEmailVerified()) {
            return MessageResponse.builder()
                    .success(true)
                    .message("Your email is already verified. You can log in.")
                    .email(user.getEmail())
                    .build();
        }

        String freshToken = UUID.randomUUID().toString();
        user.setVerificationToken(freshToken);
        user.setVerificationTokenExpiry(Instant.now().plus(24, ChronoUnit.HOURS));
        userRepository.save(user);

        emailService.sendVerificationEmail(user.getEmail(), user.getName(), freshToken);
        log.info("Resent verification email for userId={}, email={}", user.getId(), user.getEmail());

        return MessageResponse.builder()
                .success(true)
                .message("Verification email sent. Please check your inbox.")
                .email(user.getEmail())
                .build();
    }

    private void validatePasswordPolicy(String password) {
        if (password == null || !PASSWORD_POLICY_PATTERN.matcher(password).matches()) {
            throw new BadRequestException(
                    "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
            );
        }
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .department(user.getDepartment())
                .designation(user.getDesignation())
                .isActive(true)
                .build();
    }

    @Transactional
    public MessageResponse changeAuthenticatedUserPassword(Integer userId, String currentPassword, String newPassword) {
        if (newPassword == null || newPassword.length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters long");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        if (DEMO_EMAIL.equalsIgnoreCase(user.getEmail())) {
            throw new BadRequestException("Password changes are disabled for the demo account.");
        }

        if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new UnauthorizedException("Current password is incorrect");
        }

        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new BadRequestException("New password must be different from your current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Password updated for authenticated userId={}", userId);

        return MessageResponse.builder()
                .success(true)
                .message("Password updated successfully")
                .build();
    }

    @Transactional
    public MessageResponse requestPasswordReset(String email) {
        MessageResponse genericSuccess = MessageResponse.builder()
                .success(true)
                .message("If an account exists, a password reset link has been sent.")
                .build();

        var optionalUser = userRepository.findByEmail(email.toLowerCase().trim());
        if (optionalUser.isEmpty()) {
            log.info("[Password Reset] Email '{}' not found. Returning generic success.", email);
            return genericSuccess;
        }

        User user = optionalUser.get();
        if (DEMO_EMAIL.equalsIgnoreCase(user.getEmail())) {
            return genericSuccess;
        }
        Instant now = Instant.now();

        // Rate limit: check if a reset was requested in last 60 seconds
        var recentTokens = resetTokenRepository.findRecentTokensByUserId(user.getId(), now.minus(60, ChronoUnit.SECONDS));
        if (!recentTokens.isEmpty()) {
            log.warn("[Password Reset Rate Limit] User ID {} requested reset within 60s limit.", user.getId());
            return genericSuccess;
        }

        // Delete previous unused tokens
        resetTokenRepository.deleteUnusedTokensByUserId(user.getId());

        // Generate 64-byte url-safe token and SHA-256 hash
        byte[] randomBytes = new byte[48];
        secureRandom.nextBytes(randomBytes);
        String plaintextToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        String tokenHash = hashToken(plaintextToken);

        PasswordResetToken record = PasswordResetToken.builder()
                .user(user)
                .tokenHash(tokenHash)
                .expiresAt(now.plus(30, ChronoUnit.MINUTES))
                .used(false)
                .createdAt(now)
                .build();

        resetTokenRepository.save(record);

        // Dispatch Email
        emailService.sendPasswordResetEmail(user.getEmail(), user.getName(), plaintextToken);
        log.info("[Password Reset] Successfully generated token for User ID {}.", user.getId());

        return genericSuccess;
    }

    @Transactional(readOnly = true)
    public MessageResponse validateResetToken(String plaintextToken) {
        if (plaintextToken == null || plaintextToken.isBlank()) {
            return MessageResponse.builder().valid(false).reason("invalid").build();
        }

        String tokenHash = hashToken(plaintextToken);
        var optionalRecord = resetTokenRepository.findByTokenHash(tokenHash);

        if (optionalRecord.isEmpty()) {
            return MessageResponse.builder().valid(false).reason("invalid").build();
        }

        PasswordResetToken tokenRecord = optionalRecord.get();

        if (tokenRecord.getUsed()) {
            return MessageResponse.builder().valid(false).reason("used").build();
        }

        if (tokenRecord.getExpiresAt().isBefore(Instant.now())) {
            return MessageResponse.builder().valid(false).reason("expired").build();
        }

        return MessageResponse.builder()
                .valid(true)
                .reason("ok")
                .email(tokenRecord.getUser().getEmail())
                .build();
    }

    @Transactional
    public MessageResponse resetPasswordWithToken(String plaintextToken, String password, String confirmPassword) {
        if (!password.equals(confirmPassword)) {
            throw new BadRequestException("Passwords do not match.");
        }

        if (password.length() < 8) {
            throw new BadRequestException("Password must be at least 8 characters long.");
        }
        if (!password.matches(".*[A-Z].*")) {
            throw new BadRequestException("Password must contain at least one uppercase letter.");
        }
        if (!password.matches(".*[a-z].*")) {
            throw new BadRequestException("Password must contain at least one lowercase letter.");
        }
        if (!password.matches(".*\\d.*")) {
            throw new BadRequestException("Password must contain at least one number.");
        }
        if (!password.matches(".*[^a-zA-Z0-9].*")) {
            throw new BadRequestException("Password must contain at least one special character.");
        }

        MessageResponse validation = validateResetToken(plaintextToken);
        if (!Boolean.TRUE.equals(validation.getValid())) {
            String reason = validation.getReason();
            if ("expired".equals(reason)) {
                throw new BadRequestException("This reset link has expired. Please request a new one.");
            } else if ("used".equals(reason)) {
                throw new BadRequestException("This reset link has already been used.");
            } else {
                throw new BadRequestException("Invalid reset link.");
            }
        }

        String tokenHash = hashToken(plaintextToken);
        PasswordResetToken tokenRecord = resetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadRequestException("Invalid reset link."));

        User user = tokenRecord.getUser();
        user.setPassword(passwordEncoder.encode(password));
        userRepository.save(user);

        // Delete all reset tokens for this user
        resetTokenRepository.deleteAllTokensByUserId(user.getId());

        log.info("[Password Reset Success] Password updated for User ID {} ({}).", user.getId(), user.getEmail());

        return MessageResponse.builder()
                .success(true)
                .message("Password reset successfully. You can now log in with your new password.")
                .build();
    }

    private String hashToken(String plaintextToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(plaintextToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
