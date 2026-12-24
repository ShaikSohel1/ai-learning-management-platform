package com.sohel.ailms.controller;

import com.sohel.ailms.dto.auth.*;
import com.sohel.ailms.exception.UnauthorizedException;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping({"/auth", "/api/auth"})
@Tag(name = "Authentication", description = "User registration, authentication, profile, and password reset endpoints")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user account")
    public MessageResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.registerUser(request);
    }

    @GetMapping("/verify-email")
    @Operation(summary = "Verify user email address using verification token")
    public MessageResponse verifyEmail(@RequestParam("token") String token) {
        return authService.verifyEmail(token);
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Resend email verification link")
    public MessageResponse resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
        return authService.resendVerificationEmail(request.getEmail());
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and issue JWT bearer token")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.loginUser(request);
    }

    @PostMapping("/demo-login")
    @Operation(summary = "Authenticate as the seeded demo learner for recruiter preview")
    public AuthResponse demoLogin() {
        return authService.demoLogin();
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public UserResponse getMe(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return authService.getCurrentUser(userDetails.getId());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin dashboard verification endpoint")
    public Map<String, Object> adminDashboard(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return Map.of(
                "message", "Welcome Admin",
                "user", userDetails.getName()
        );
    }

    @PostMapping("/update-password")
    @Operation(summary = "Update authenticated user password")
    public MessageResponse updatePassword(
            @Valid @RequestBody UpdatePasswordRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return authService.changeAuthenticatedUserPassword(
                userDetails.getId(),
                request.getCurrentPassword(),
                request.getNewPassword()
        );
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request secure password reset email")
    public MessageResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.requestPasswordReset(request.getEmail());
    }

    @GetMapping("/validate-reset-token")
    @Operation(summary = "Validate reset token validity and expiration")
    public MessageResponse validateResetToken(@RequestParam("token") String token) {
        return authService.validateResetToken(token);
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using verified token")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return authService.resetPasswordWithToken(request.getToken(), request.getPassword(), request.getConfirmPassword());
    }
}
