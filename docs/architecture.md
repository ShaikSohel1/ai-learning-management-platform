# High-Level System Architecture

This document provides an architectural specification of **Tracepath**.

---

## 🏗️ System Component Architecture

```mermaid
graph TD
    subgraph Frontend Layer React 18 / Vite 5 / Tailwind CSS v4
        UI[AppShell & Layout Components] --> Router[React Router v7]
        Router --> Views[Landing / Dashboard / Courses / MyLearning / AIAssistant / KnowledgeBase / Admin]
        Views --> APIService[Axios API Client Services]
    end

    subgraph API Gateway & Security Layer Spring Boot 4.2.0
        APIService -->|HTTPS REST| RestControllers[Spring Boot REST Controllers - Port 8000]
        RestControllers --> CorsFilter[CORS Security Filter]
        RestControllers --> JwtFilter[Stateless JWT Authentication Filter]
        JwtFilter --> SecurityContext[Spring Security 7 Context & RBAC]
    end

    subgraph Service Layer Java 21 LTS
        RestControllers --> AIService[AiService Facade]
        RestControllers --> RAGService[RagService Engine]
        RestControllers --> WorkflowEngine[WorkflowEngine Multi-Agent System]
        RestControllers --> AuthService[AuthService & Token Service]
        RestControllers --> CourseService[Course & Lesson Service]
        RestControllers --> EnrollmentService[Enrollment & Certificate Service]
    end

    subgraph Data & Storage Layer
        AuthService --> JPA[Spring Data JPA / Hibernate 7.4]
        CourseService --> JPA
        EnrollmentService --> JPA
        JPA --> Postgres[(PostgreSQL / Supabase / Neon)]
        RAGService --> VectorDB[(InMemoryCosineVectorStore)]
    end

    subgraph Multi-Provider AI Engine
        AIService --> LLMManager[LlmManager Orchestrator]
        RAGService --> LLMManager
        WorkflowEngine --> LLMManager
        
        LLMManager --> ProviderRegistry[ProviderRegistry]
        ProviderRegistry --> GroqProvider[GroqProvider - Llama 3.3 70B]
        ProviderRegistry --> GeminiProvider[GeminiProvider - Gemini 2.0 Flash]
        ProviderRegistry --> OpenRouterProvider[OpenRouterProvider - Fallback Gateway]

        GroqProvider --> GroqAPI[Groq API Cloud]
        GeminiProvider --> GeminiAPI[Google Gemini Cloud API]
        OpenRouterProvider --> OpenRouterAPI[OpenRouter Cloud API]
    end
```

---

## 🔄 End-to-End User Interaction Flow

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant React as React Client
    participant API as Spring Boot 4 Backend
    participant RAG as RagService
    participant LLM as LlmManager
    participant DB as PostgreSQL DB

    Student->>React: Submit Knowledge Query / Chat Prompt
    React->>API: POST /api/ai/chat or /api/knowledge/query (Bearer JWT)
    API->>API: JwtAuthenticationFilter validates HMAC-SHA256 signature
    API->>RAG: search(query, topK)
    RAG-->>API: Return top N context chunks (normalized cosine similarity)
    API->>LLM: generateContent(prompt + context)
    LLM->>LLM: Try Groq models -> Gemini fallbacks -> OpenRouter
    LLM-->>API: Return synthesized AI answer with confidence score
    API->>DB: Log conversation & audit record via JPA
    API-->>React: 200 OK (Response text + citations)
    React-->>Student: Display AI answer with source citations
```
