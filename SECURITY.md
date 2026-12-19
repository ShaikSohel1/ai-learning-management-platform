# Security Architecture & Policies

This document outlines the security controls, authentication mechanisms, data protection practices, and threat mitigation strategies implemented in the **AI Learning Management Platform** (Java 21 / Spring Boot 3).

---

## 🛡️ Security Architecture Overview

```mermaid
graph TD
    Client[Web Browser / React Frontend] -->|HTTPS Request + Bearer JWT| CorsFilter[CorsFilter]
    CorsFilter --> SecurityFilterChain[SecurityFilterChain]
    SecurityFilterChain --> JwtFilter[JwtAuthenticationFilter]
    
    subgraph Spring Security Context
        JwtFilter -->|Validate & Extract Claims| JwtService[JwtService HMAC-SHA256]
        JwtFilter -->|Load User Details| UserDetailsService[CustomUserDetailsService]
        UserDetailsService --> SecurityContext[SecurityContextHolder]
    end

    subgraph Method Security & Access Control
        SecurityContext --> PreAuthorize[@PreAuthorize RBAC Guard]
        PreAuthorize --> Controller[REST Controllers]
        Controller --> ServiceLayer[Service Layer - BCrypt / Auditing]
    end

    subgraph External & AI Protection
        ServiceLayer --> LlmManager[LlmManager - Secret Masking]
        LlmManager --> ExternalAPIs[Groq / Gemini / OpenRouter APIs]
    end
```

---

## 🔑 1. Authentication & JWT Controls

### Token Generation & Verification
- **Library**: `io.jsonwebtoken:jjwt-api:0.12.6`
- **Algorithm**: `HS256` (HMAC with SHA-256 using 256-bit cryptographically secure keys).
- **Fail-Fast Production Validation**: In `prod` profile, `JwtService` refuses to start if `JWT_SECRET` is blank, shorter than 32 bytes, or set to the public dev placeholder.
- **Session Policy**: `SessionCreationPolicy.STATELESS` (zero server-side session state).
- **Expiration**: Configurable via `jwt.expiration-minutes` / `ACCESS_TOKEN_EXPIRE_MINUTES` (default 1440 minutes / 24 hours).
- **Authenticated Password Updates**: `POST /auth/update-password` requires an authenticated session and verifies the user's `current_password` before hashing and saving the new password.

### Password Hashing
- **Algorithm**: `BCryptPasswordEncoder` configured via Spring Security `PasswordEncoder` bean.
- Plaintext passwords are **never** stored, serialized in DTOs, or output to logs.

---

## 🔐 2. Role-Based Access Control (RBAC) & Perimeter Hardening

The platform enforces method-level security enabled via `@EnableMethodSecurity` alongside HTTP filter defenses:

| Role | Access Scope | Enforced By |
| :--- | :--- | :--- |
| `ROLE_USER` | Access enrolled courses, AI Assistant, personal learning paths, knowledge base search/Q&A. | `@AuthenticationPrincipal CustomUserDetails` |
| `ROLE_INSTRUCTOR` | Create/edit courses, upload/reindex/delete knowledge documents. | `@PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")` |
| `ROLE_ADMIN` | Full system governance, admin dashboard/health/users, course deletion, Actuator metrics/prometheus. | `@PreAuthorize("hasRole('ADMIN')")` |

### Additional Perimeter Controls
- **Rate Limiting (`RateLimitFilter`)**: Sliding-window per-IP throttling on authentication (`/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`) and AI/knowledge endpoints (`/ai/**`, `/agents/**`, `/knowledge/upload`, `/knowledge/ask`) returning `429 Too Many Requests` with `Retry-After`.
- **Security Headers**: Spring Security (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) and Nginx/Vercel frontend headers.
- **Export & Injection Hardening**: CSV formula neutralization (`ReportService`), iCalendar CRLF/property sanitization (`CalendarService`), SQL `LIKE` wildcard escaping (`CourseRepository`), and HTML-escaped reset emails (`EmailService`).
- **Production Profile Restrictions**: Swagger/OpenAPI endpoints are disabled in `application-prod.yml`, and sensitive Actuator endpoints require `ADMIN`.

---

## 🌐 3. CORS Configuration

CORS policies are configured centrally in `CorsConfig.java` and applied as the first filter in the Spring Security chain:
- **Allowed Origins**: Configurable via `CORS_ALLOWED_ORIGINS` (supports localhost:5173, localhost:3000, production domains).
- **Allowed Methods**: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`.
- **Allowed Headers**: `Authorization`, `Content-Type`, `Accept`, `X-Requested-With`.
- **Credentials**: `setAllowCredentials(true)`.

---

## 🔒 4. Secret & Environment Variable Management

- API keys (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`), database passwords, and JWT signing keys are loaded strictly from environment variables.
- Sensitive values are scrubbed before logging; error handlers return structured JSON error payloads without stack traces or internal secrets.
