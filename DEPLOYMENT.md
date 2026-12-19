# Production Deployment Guide

This guide details the step-by-step instructions for deploying **Tracepath** to production environments, including the **Spring Boot 4.2.0 / Java 21 Backend** (Docker / Render / Railway / Cloud VM), **Vercel** (React + Tailwind CSS v4 Frontend), **Supabase / Neon** (PostgreSQL Database), and the AI orchestration layer.

---

## 🏗️ Production Infrastructure Topography

```mermaid
graph TD
    Client[Users / Browsers] -->|HTTPS| Vercel[Vercel Frontend - React 18 / Vite 5 / Tailwind CSS v4]
    Vercel -->|HTTPS REST API| Backend[Spring Boot 4.2 API Service - Java 21 LTS]

    subgraph Backend Cloud Instance
        Backend --> SecurityFilter[Spring Security 7 / Stateless JWT]
        Backend --> LLMManager[LlmManager Orchestrator]
        Backend --> VectorStore[VectorStoreService - Cosine Similarity]
        Backend --> Flyway[Flyway Database Migrations]
    end

    subgraph Managed Cloud Infrastructure
        Backend -->|JDBC Hikari Connection Pool| Supabase[(Supabase Serverless Postgres)]
        LLMManager -->|Primary Model Chain| GroqAPI[Groq API Cloud]
        LLMManager -->|Fallback Model Chain| GeminiAPI[Google Gemini API]
        LLMManager -->|Tertiary Fallback| OpenRouterAPI[OpenRouter Gateway]
    end
```

---

## 1. Supabase Database Provisioning

1. Log in to [Supabase Console](https://supabase.com) and create a new project.
2. Under **Project Settings $\rightarrow$ Database**, retrieve your connection URI:
   ```text
   jdbc:postgresql://db.[REF].supabase.co:5432/postgres?sslmode=require
   ```
3. Under **Project Settings $\rightarrow$ API**, retrieve:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Flyway automatically runs all database migrations on Spring Boot startup:
   - Located in: `backend-java/src/main/resources/db/migration/` (`V1__initial_schema.sql`, `V2__schema_constraints.sql`)
   - Automatically provisions all relational tables, indexes, constraints, and audit logs.

---

## 2. Backend Production Deployment (Docker / Cloud Host)

### Option A: Deploy via Docker (Recommended)

The backend includes a production-ready, multi-stage `Dockerfile`:
```bash
cd backend-java
docker build -t ai-lms-backend:latest .
docker run -p 8000:8000 --env-file .env ai-lms-backend:latest
```

### Option B: Deploy to Render / Railway / Cloud Provider

1. Connect your Git repository.
2. Set build options:
   - **Environment**: Docker (or Java 21 Native)
   - **Dockerfile Path**: `backend-java/Dockerfile`
   - **Context Directory**: `backend-java`
   - **Port**: `8000`
3. If building natively with Maven:
   - **Build Command**: `./mvnw clean package -DskipTests`
   - **Start Command**: `java -jar target/ai-learning-management-platform-1.0.0.jar`
4. Set Environment Variables in your Cloud Dashboard:

| Variable | Recommended Value | Description |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | `prod` | Activates production Spring profile |
| `DATABASE_URL` | `jdbc:postgresql://db.[REF].supabase.co:5432/postgres?sslmode=require` | Supabase Postgres JDBC URI |
| `DATABASE_USERNAME` | `postgres` | Database username |
| `DATABASE_PASSWORD` | `[YOUR_PASSWORD]` | Database password |
| `JWT_SECRET` | `[64_CHAR_HEX_OR_BASE64_STRING]` | Production JWT Signing Key (256-bit+, non-default required in `prod`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiration duration (24 hours in minutes) |
| `PRIMARY_PROVIDER` | `groq` | Primary LLM Provider |
| `FALLBACK_PROVIDERS` | `gemini,openrouter` | Fallback LLM Provider chain |
| `GROQ_API_KEY` | `gsk_...` | Production Groq API Key |
| `GEMINI_API_KEY` | `AIzaSy...` | Production Google Gemini API Key |
| `OPENROUTER_API_KEY` | `sk-or-...` | Production OpenRouter API Key (Optional) |
| `RESEND_API_KEY` | `re_...` | Resend API key for password reset emails (Optional) |
| `CORS_ALLOWED_ORIGINS` | `https://your-frontend.vercel.app` | Allowed CORS frontend origin(s) |

---

## 3. Vercel Frontend Deployment

1. Import your project into [Vercel Console](https://vercel.com).
2. Set directory settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Configure Environment Variables in Vercel:
   ```env
   VITE_API_URL=https://your-backend-api.onrender.com
   ```
4. Deploy the project. The configuration in `frontend/vercel.json` will automatically route Single Page App client routes correctly.

---

## 4. Production Health Checks & Diagnostics

After deployment, verify system health using the built-in diagnostic and Actuator endpoints:

### 1. Spring Boot Actuator Health Check
```bash
curl -X GET https://your-backend.com/actuator/health
```
**Expected Response**:
```json
{
  "status": "UP"
}
```

### 2. Multi-Provider AI Health Check
```bash
curl -X GET https://your-backend.com/health/ai
```

### 3. Interactive OpenAPI / Swagger Documentation (Dev Profile Only)
In `dev` profile, navigate to `http://localhost:8000/swagger-ui.html`. Swagger/OpenAPI is disabled automatically in `prod` (`application-prod.yml`).

---

## 📋 Production Readiness Checklist

- [x] `backend-java` compiles cleanly with Java 21 LTS (`./mvnw clean package`).
- [x] All 40 automated tests pass (`./mvnw clean test`).
- [x] Multi-stage `Dockerfile` verified (Temurin 21 JRE runtime).
- [x] `AI_PRIMARY_PROVIDER` configured to `groq` with `GROQ_API_KEY`.
- [x] `GEMINI_API_KEY` configured as resilient fallback provider.
- [x] CORS configuration configured for Vercel production domain.
- [x] `JWT_SECRET` generated with a cryptographically secure 256-bit key.
- [x] PostgreSQL connection pool configured via HikariCP and verified on Supabase.
- [x] Flyway database migrations validated against target schema.
- [x] Vercel frontend build verified with `VITE_API_URL` pointing to Spring Boot.
