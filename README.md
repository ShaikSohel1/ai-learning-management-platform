<div align="center">
  <h1>🚀 AI Learning Management Platform</h1>
  <p><strong>Enterprise-Grade, Multi-Provider AI-Native Learning & Upskilling Ecosystem</strong></p>

  [![Java](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
  [![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.3-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
  [![Spring Security](https://img.shields.io/badge/Spring_Security-6.x-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)](https://spring.io/projects/spring-security)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![React](https://img.shields.io/badge/React-18_Vite-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-F54E00?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com/)
  [![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.0_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
  [![Docker](https://img.shields.io/badge/Docker-Multi_Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
</div>

---

## 📖 Overview

The **AI Learning Management Platform** is a production-grade, enterprise-scale learning management ecosystem designed to accelerate career transformation, automate corporate upskilling, and power intelligent document knowledge retrieval.

Engineered with **Java 21 LTS** and **Spring Boot 3**, the backend features:
- **Multi-Provider AI Resilience**: Zero-downtime AI inference with automatic failover across **Groq** (`llama-3.3-70b-versatile`), **Google Gemini** (`gemini-2.0-flash`), and **OpenRouter** (`meta-llama/llama-3.3-70b-instruct`).
- **Enterprise RAG Engine**: Hybrid semantic search, context compression, and citation verification over company documents (PDFs, DOCX, TXT) powered by normalized cosine similarity indexing.
- **Autonomous Multi-Agent Workflow Platform**: 8 specialized cooperating AI agents (Career Planner, Skill Gap, Course Recommendation, Assessment, Enrollment, Knowledge, Certificate, and Dashboard Insights) operating with persistent memory.
- **Robust Security & RBAC**: Stateless JWT authentication (fail-fast secret validation in `prod`), BCrypt password hashing, sliding-window rate limiting, HTTP security headers, and method-level Role-Based Access Control (`USER`, `INSTRUCTOR`, `ADMIN`).
- **Zero Frontend Disruption**: Seamless dual routing (`/path` and `/api/path`) allowing the modern React 18 / Vite frontend to connect seamlessly locally or behind Nginx in Docker.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client[Web Browser - React 18 / Vite] -->|REST / JSON| Gateway[Spring Boot 3 REST Gateway - Port 8000]

    subgraph Security & Access Control
        Gateway --> SecurityFilter[Spring Security 6 Filter Chain]
        SecurityFilter --> JwtService[Stateless JWT / HMAC-SHA256]
        SecurityFilter --> RBAC[Role-Based Access Control - STUDENT / INSTRUCTOR / ADMIN]
    end

    subgraph Service & Persistence Layer
        SecurityFilter --> ServiceLayer[Enterprise Service Layer]
        ServiceLayer --> JPA[Spring Data JPA / Hibernate 6]
        JPA --> Postgres[(PostgreSQL / Supabase)]
        Postgres -.-> Flyway[Flyway Versioned Migrations]
    end

    subgraph AI Orchestration Layer
        ServiceLayer --> AiService[AI Service Facade]
        AiService --> LlmManager[LlmManager Orchestrator]
        LlmManager --> ProviderRegistry[ProviderRegistry]
        ProviderRegistry -->|Primary| Groq[GroqProvider - Llama 3.3 70B]
        ProviderRegistry -->|Fallback 1| Gemini[GeminiProvider - Gemini 2.0 Flash]
        ProviderRegistry -->|Fallback 2| OpenRouter[OpenRouterProvider - Fallback Gateway]
    end

    subgraph Enterprise RAG Pipeline
        ServiceLayer --> RagService[RagService Engine]
        RagService --> DocumentLoader[DocumentLoader - PDFBox / POI]
        RagService --> TextChunker[TextChunker - 500c / 50o]
        RagService --> EmbeddingService[EmbeddingService]
        RagService --> VectorStore[VectorStoreService - Cosine Similarity]
        RagService --> QueryProcessor[QueryProcessor - Intent & Keywords]
        RagService --> Reranker[Reranker - Hybrid Scoring]
        RagService --> ContextCompressor[ContextCompressor]
    end

    subgraph Multi-Agent Workflow Engine
        ServiceLayer --> WorkflowEngine[WorkflowEngine]
        WorkflowEngine --> AgentManager[AgentManager - Intelligent Router]
        AgentManager --> Agents[8 Specialized Autonomous Agents]
        WorkflowEngine --> ToolRegistry[ToolRegistry - Safe System Actions]
        WorkflowEngine --> AgentMemory[AgentMemoryStore - Context Window]
    end
```

---

## 🤖 8 Autonomous Specialized Agents

| Agent | Domain Responsibility | Tools Utilized |
| :--- | :--- | :--- |
| **Career Planner Agent** | Decomposes high-level career aspirations into sequential milestone roadmaps. | `course_search_tool` |
| **Skill Gap Agent** | Calculates delta between current proficiencies and target industry competencies. | None (Analytical Engine) |
| **Course Recommendation Agent** | Selects and ranks highest-fit curriculum matching missing skill vectors. | `course_search_tool` |
| **Assessment Agent** | Generates diagnostic quizzes and verifies conceptual retention. | None (Synthesizer) |
| **Enrollment Agent** | Performs automated course registration and learning progress tracking. | `enroll_course_tool`, `check_progress_tool` |
| **Knowledge Agent** | Queries enterprise SOPs, policies, and training materials with citations. | `rag_knowledge_tool` |
| **Certificate Agent** | Verifies 100% completion eligibility and issues digital verifiable credentials. | `generate_certificate_tool`, `check_progress_tool` |
| **Dashboard Insights Agent** | Analyzes learning velocity, velocity metrics, and drop-off risks. | `dashboard_stats_tool` |

---

## 📁 Project Structure

```text
ai-learning-management-platform/
├── backend-java/                            # Spring Boot 3 Backend
│   ├── pom.xml                              # Maven Configuration & Dependencies
│   ├── Dockerfile                           # Multi-Stage Container Build
│   ├── .env.example                         # Environment Variables Template
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/sohel/ailms/
│   │   │   │   ├── AiLearningManagementApplication.java
│   │   │   │   ├── config/                  # SecurityConfig, CorsConfig, OpenApiConfig
│   │   │   │   ├── controller/              # Auth, Course, Enrollment, AI, Agent, RAG, Admin
│   │   │   │   ├── service/                 # Business logic, Transactional services
│   │   │   │   ├── repository/              # Spring Data JPA Repositories
│   │   │   │   ├── entity/                  # JPA Entities (User, Course, Lesson, Enrollment, etc.)
│   │   │   │   ├── dto/                     # Request and Response Transfer Objects
│   │   │   │   ├── security/                # JwtService, CustomUserDetails, AuthFilter
│   │   │   │   ├── exception/               # GlobalExceptionHandler, Custom Exceptions
│   │   │   │   └── ai/
│   │   │   │       ├── provider/            # LlmManager, ProviderRegistry, Groq, Gemini
│   │   │   │       ├── rag/                 # VectorStore, Chunker, Loader, Reranker
│   │   │   │       └── workflow/            # WorkflowEngine, AgentManager, 8 Agents
│   │   │   └── resources/
│   │   │       ├── application.yml          # Base YAML Configuration
│   │   │       ├── application-dev.yml      # Development Profile
│   │   │       ├── application-prod.yml     # Production Profile
│   │   │       └── db/migration/            # Flyway V1-V2 SQL Migrations
│   │   └── test/
│   │       ├── java/com/sohel/ailms/        # 40 Unit & Integration Tests (MockMvc, H2)
│   │       └── resources/application-test.yml
├── frontend/                                # React 18 + Vite Frontend + Nginx config
├── docker-compose.yml                       # Multi-Container Compose Orchestration
├── MIGRATION_GUIDE.md                       # Comprehensive Python to Java Migration Guide
├── DATABASE.md                              # Relational Database & Entity Specs
└── SECURITY.md                              # Security Architecture & Policies
```

---

## 🛠️ Technology Stack

- **Backend Framework**: Spring Boot 3.4.3
- **Language**: Java 21 LTS
- **Security**: Spring Security 6, JJWT (io.jsonwebtoken 0.12.6), BCrypt
- **ORM & Database**: Spring Data JPA, Hibernate 6.6, PostgreSQL Driver, Flyway 10
- **Document Processing**: Apache PDFBox 3.0.4, Apache POI 5.4.0 (DOCX)
- **Monitoring & API Docs**: Spring Boot Actuator, SpringDoc OpenAPI 2.8.5 (Swagger UI)
- **Testing**: JUnit 5, Mockito, Spring Boot Test, MockMvc, AssertJ, H2 Database
- **Frontend**: React 18, Vite 5, Recharts, Framer Motion, Axios, Lucide Icons, Nginx (Docker)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Java 21 LTS JDK installed
- PostgreSQL 15+ (or Supabase connection string)
- Node.js 18+ (for frontend)

### 2. Backend Setup
```bash
# Navigate to Java backend directory
cd backend-java

# Copy environment configuration
cp .env.example .env

# Edit .env with your database credentials and API keys (Groq, Gemini)
# Run tests
./mvnw clean test

# Start the Spring Boot application
./mvnw spring-boot:run
```
The server will start on `http://localhost:8000`.

- **Swagger UI**: [http://localhost:8000/swagger-ui.html](http://localhost:8000/swagger-ui.html)
- **OpenAPI JSON**: [http://localhost:8000/v3/api-docs](http://localhost:8000/v3/api-docs)
- **Actuator Health**: [http://localhost:8000/actuator/health](http://localhost:8000/actuator/health)

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend connects automatically to `http://localhost:8000`.

---

## 🐳 Running with Docker

Run the complete multi-tier application (PostgreSQL + Spring Boot Backend + React Frontend) with one command:

```bash
docker compose up --build
```

---

## 🧪 Automated Testing Suite

The project includes 40 automated tests covering controllers, RBAC, security filters, rate limiting, JWT validation, services, AI failover, and workflow execution:

```bash
cd backend-java
./mvnw test
```

### Test Coverage Highlights:
- **`AuthServiceTest`**: User registration, conflict prevention on duplicate emails, login validation, token issuance.
- **`CourseServiceTest`**: Catalog querying, filtering, course creation by instructors, not-found handling.
- **`EnrollmentServiceTest`**: Enrollment state transitions, duplicate prevention, 100% completion certificate issuance.
- **`LlmManagerTest`**: Primary provider success, automatic failover when primary throws 429/500, controlled exception when all providers exhausted.
- **`RagServiceTest`**: Text chunking, in-memory cosine vector store similarity search, answer generation with citations.
- **`WorkflowEngineTest`**: Multi-agent routing, tool execution, session memory recording.
- **`AuthControllerTest` (MockMvc)**: HTTP 201 Created on register, 400 Bad Request on invalid email/password, 401 Unauthorized on unauthenticated `/auth/me`.
- **`CourseControllerSecurityTest` (MockMvc)**: Public GET access, 401 on unauthenticated POST, 403 Forbidden for STUDENT role, 201 Created for ADMIN/INSTRUCTOR.

---

## 💡 Technical Interview Discussion Points

When discussing this platform in software engineering interviews, key topics include:

1. **Why Spring Boot over FastAPI for Enterprise?**
   - Strong compile-time typing and maintainability at scale.
   - Comprehensive ecosystem for enterprise identity (Spring Security), data access (Spring Data JPA), and transactional boundaries (`@Transactional`).
   - Standardized monitoring and production health metrics out-of-the-box with Actuator.

2. **How does the AI Provider Failover Engine work?**
   - Implements the Strategy and Chain-of-Responsibility design patterns.
   - Requests attempt execution with the primary low-latency provider (Groq Llama 3.3). If rate limits (429) or downtime occur, the `LlmManager` transparently catches the failure, logs the incident, and executes against the secondary provider (Gemini 2.0 Flash) without dropping the user request.

3. **How does the RAG Pipeline operate?**
   - Documents are uploaded via multipart form data, parsed via Apache PDFBox/POI, chunked into 500-character windows with 50-character overlap, embedded into float vectors, and stored in a vector index with normalized cosine similarity search.
   - User queries undergo keyword extraction and intent analysis, retrieve top-K semantic chunks, pass through a hybrid reranker, compress context, and prompt the LLM to produce verifiable answers with document citations.

4. **JPA Relationship Optimization:**
   - Entities use `FetchType.LAZY` for collections and parent associations to avoid unintended eager joins.
   - Specialized queries use `JOIN FETCH` (e.g., `findByUserIdWithCourse`) to eliminate N+1 query problems when rendering dashboards.