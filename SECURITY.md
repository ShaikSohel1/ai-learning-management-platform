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
- **Session Policy**: `SessionCreationPolicy.STATELESS` (zero server-side session state).
- **Expiration**: Configurable via `jwt.expiration-minutes` (default 1440 minutes / 24 hours).
- **Payload Schema**:
  ```json
  {
    "sub": "1",
    "email": "learner@enterprise.com",
    "role": "User",
    "iat": 1785310000,
    "exp": 1785396400
  }
  ```

### Password Hashing
- **Algorithm**: `BCryptPasswordEncoder` configured via Spring Security `PasswordEncoder` bean.
- Plaintext passwords are **never** stored, serialized in DTOs, or output to logs.

---

## 🔐 2. Role-Based Access Control (RBAC)

The platform enforces method-level security enabled via `@EnableMethodSecurity`:

| Role | Access Scope | Enforced By |
| :--- | :--- | :--- |
| `ROLE_USER` / `STUDENT` | Access enrolled courses, AI Assistant, personal learning paths, knowledge base chat. | `@AuthenticationPrincipal CustomUserDetails` |
| `ROLE_INSTRUCTOR` | Create courses, manage lessons, publish curriculum modules. | `@PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")` |
| `ROLE_ADMIN` | Full system governance, audit log exports, user administration, system metrics. | `@PreAuthorize("hasRole('ADMIN')")` |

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
