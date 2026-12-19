# Authentication & JWT Security Specification

This document details the user authentication workflows, JWT token issuance, password reset mechanics, and Role-Based Access Control (RBAC) in the **Tracepath** **Spring Boot 4** backend.

---

## 🔐 JWT Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Client
    participant API as Spring Boot 4 Backend
    participant DB as Supabase PostgreSQL

    User->>React: Enter Email & Password
    React->>API: POST /api/auth/login
    API->>DB: Query user by email (UserRepository)
    DB-->>API: Return User entity with BCrypt password hash
    API->>API: PasswordEncoder.matches(rawPassword, encodedPassword)
    API->>API: Generate Signed JWT Token via JwtService (HMAC-SHA256)
    API-->>React: 200 OK (access_token, token_type, user)
    React->>React: Store token in LocalStorage / Axios Authorization header
    
    rect rgb(240, 255, 240)
        note over React,API: Authenticated Request Execution
        React->>API: GET /api/courses (Authorization: Bearer <token>)
        API->>API: JwtAuthenticationFilter validates signature & loads SecurityContext
        API-->>React: 200 OK (Protected Data)
    end
```

---

## 🔑 Password Reset Protocol

1. **Request Reset**: User posts email to `POST /api/auth/forgot-password`.
2. **Token Issue**: Backend creates a 64-character random hex token in `password_reset_tokens` table with `expires_at = NOW() + 15 mins`.
3. **Email Delivery**: Token reset URL is delivered via Resend Email API (`/reset-password?token=...`).
4. **Token Consumption**: User posts new password and token to `POST /api/auth/reset-password`. Token is verified and marked `used = true`.
