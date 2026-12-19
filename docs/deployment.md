# Cloud Deployment & Infrastructure Guide

This document provides deployment guidelines for deploying **Tracepath** to production cloud environments (**Docker**, **Render**, **Railway**, **Vercel**, **Supabase**, **Neon**).

---

## 🏗️ Production Architecture Topography

```mermaid
graph TD
    Client[Web Browsers] -->|HTTPS| Vercel[Vercel Frontend - React 18 / Vite 5 / Tailwind CSS v4]
    Vercel -->|HTTPS REST| SpringBoot[Spring Boot 4.2 Container - Java 21 LTS]

    subgraph Backend Cloud Instance
        SpringBoot --> LLMManager[LlmManager Orchestrator]
        SpringBoot --> VectorStore[VectorStoreService - Cosine Similarity]
        SpringBoot --> Flyway[Flyway Migrations]
    end

    subgraph Managed Cloud Infrastructure
        SpringBoot --> Supabase[(Supabase Serverless Postgres)]
        LLMManager --> GroqCloud[Groq API Cloud]
        LLMManager --> GeminiCloud[Google Gemini Cloud API]
        LLMManager --> OpenRouterCloud[OpenRouter Gateway]
    end
```

---

## 🚀 Environment Configuration Matrix

Ensure all variables are populated in your production environment settings:

```env
SPRING_PROFILES_ACTIVE=prod
SERVER_PORT=8000

# Database Configuration (Supabase / Neon PostgreSQL JDBC)
DATABASE_URL=jdbc:postgresql://db.[REF].supabase.co:5432/postgres?sslmode=require
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=[YOUR_PASSWORD]

# JWT Authentication
JWT_SECRET=[64_BYTE_RANDOM_HEX_KEY]
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Multi-Provider AI Configuration
PRIMARY_PROVIDER=groq
FALLBACK_PROVIDERS=gemini,openrouter

GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AIzaSy...
OPENROUTER_API_KEY=sk-or-...

# Security & CORS
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
```
