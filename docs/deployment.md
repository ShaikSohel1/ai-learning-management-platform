# Cloud Deployment & Infrastructure Guide

This document provides deployment guidelines for deploying the **AI Learning Management Platform** to production cloud environments (**Docker**, **Render**, **Railway**, **Vercel**, **Supabase**).

---

## 🏗️ Production Architecture Topography

```mermaid
graph TD
    Client[Web Browsers] -->|HTTPS| Vercel[Vercel Frontend - React 19 / Vite]
    Vercel -->|HTTPS REST| SpringBoot[Spring Boot 3 Container - Java 21 LTS]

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

# Database Configuration (Supabase PostgreSQL JDBC)
SPRING_DATASOURCE_URL=jdbc:postgresql://db.[REF].supabase.co:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=[YOUR_PASSWORD]

# JWT Authentication
JWT_SECRET=[64_BYTE_RANDOM_HEX_KEY]
JWT_EXPIRATION=86400000

# Multi-Provider AI Configuration
AI_PRIMARY_PROVIDER=groq
AI_FALLBACK_PROVIDERS=gemini,openrouter

GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AIzaSy...
OPENROUTER_API_KEY=sk-or-...

# Security & CORS
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
```
