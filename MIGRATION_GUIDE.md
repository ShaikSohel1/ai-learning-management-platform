# 🚀 Backend Migration Guide: Python/FastAPI to Java 21 / Spring Boot 4

This document details the architectural migration of the **Tracepath** backend from Python/FastAPI to **Java 21 LTS** and **Spring Boot 4.2.0** (upgraded from 3.4.3).

---

## 1. Architectural Evolution

| Architectural Concern | Legacy Python Backend | Production Java Backend |
| :--- | :--- | :--- |
| **Language & Runtime** | Python 3.10+ / Uvicorn | Java 21 LTS / Embedded Tomcat 11 |
| **Framework** | FastAPI 0.109+ | Spring Boot 4.2.0 (Spring Framework 7.1) |
| **Persistence / ORM** | SQLAlchemy 2.0+ (synchronous) | Spring Data JPA / Hibernate 7.4 |
| **Database Migrations** | Raw SQL scripts (`supabase_setup.sql`) | Flyway Versioned Migrations (`V1__initial_schema.sql`, `V2__schema_constraints.sql`) |
| **Security & Auth** | Custom OAuth2 Password Bearer / PyJWT | Spring Security 7 / Stateless JWT (JJWT 0.13) / RBAC |
| **Validation** | Pydantic v2 | Jakarta Bean Validation (`@Valid`, `@NotBlank`, etc.) |
| **API Documentation** | FastAPI Swagger/Redoc | SpringDoc OpenAPI 3 (`3.3.0`) / Swagger UI |
| **Multi-Provider AI** | Python Requests / Fallback loop | `AiProvider` SPI, `ProviderRegistry`, `LlmManager` Failover Engine |
| **Enterprise RAG** | ChromaDB / LangChain chunking | `InMemoryCosineVectorStore` with cosine similarity, Apache PDFBox, Apache POI |
| **Agentic Workflow** | Python loop / Dictionary states | `WorkflowEngine`, `AgentManager`, `AgentMemoryStore`, 8 Autonomous Specialized Agents |
| **Monitoring** | Custom health router | Spring Boot Actuator (`/actuator/health`, `/actuator/metrics`) + `/health/**` |
| **Containerization** | Single-stage Python Dockerfile | Multi-stage Docker build (Alpine JDK 21 $\rightarrow$ Distroless JRE 21) |

---

## 2. API Compatibility & Routing Strategy

To guarantee that the **React 18 / Vite 5 / Tailwind CSS v4** frontend functions seamlessly without requiring any breaking changes, the Java backend incorporates **Dual Endpoint Routing**:

Every `@RestController` is annotated with both root and `/api` prefixes:
- `@RequestMapping({"/auth", "/api/auth"})`
- `@RequestMapping({"/courses", "/api/courses"})`
- `@RequestMapping({"/enrollments", "/api/enrollments"})`
- `@RequestMapping({"/ai", "/api/ai"})`
- `@RequestMapping({"/agents", "/api/agents"})`
- `@RequestMapping({"/knowledge", "/api/knowledge"})`
- `@RequestMapping({"/notifications", "/api/notifications"})`
- `@RequestMapping({"/admin", "/api/admin"})`
- `@RequestMapping({"/health", "/api/health"})`

### JSON Serialization Compatibility
FastAPI models use Python snake_case serialization (e.g., `access_token`, `created_by`, `progress_percentage`).
All Spring Boot DTOs utilize Jackson annotations:
```java
@JsonProperty("access_token")
private String accessToken;

@JsonProperty("user_id")
private Integer userId;
```
This ensures zero JSON deserialization errors in frontend Axios interceptors.

---

## 3. Database Schema Compatibility

All original PostgreSQL tables and relationships were preserved:
1. `users` (SERIAL ID, unique email, BCrypt password, Role, Department)
2. `courses` (SERIAL ID, foreign key to `users.id` as creator)
3. `lessons` (SERIAL ID, foreign key to `courses.id`, order sequence)
4. `enrollments` (SERIAL ID, composite unique `user_id` + `course_id`)
5. `certificates` (SERIAL ID, unique `certificate_number`, verification URL)
6. `skills` & `employee_skills` (Relational skill matrix with proficiency levels 1-5)
7. `learning_paths` & `learning_path_courses` (Curated multi-course career milestones)
8. `notifications` (User-bound real-time alert logs)
9. `password_reset_tokens` (SHA-256 hashed secure reset tokens)
10. `audit_logs` (Security and agent execution auditing)
11. `ai_recommendations` (Cached machine learning recommendation vectors)

Schema migration is managed through Flyway (`db/migration/V1__initial_schema.sql`).

---

## 4. Multi-Provider AI Failover Architecture

The AI layer is structured around the Strategy and Chain-of-Responsibility design patterns:

```mermaid
graph TD
    Client[Controller / Service / Agent] -->|AiRequest| LlmManager[LlmManager Orchestrator]
    LlmManager --> ProviderRegistry[ProviderRegistry]
    ProviderRegistry --> Groq[GroqProvider - Primary: Llama-3.3-70B]
    ProviderRegistry --> Gemini[GeminiProvider - Secondary: Gemini-2.0-Flash]
    ProviderRegistry --> OpenRouter[OpenRouterProvider - Tertiary: Fallback Gateway]

    Groq -- Error / 429 --> Gemini
    Gemini -- Quota Exceeded --> OpenRouter
    OpenRouter -- Error --> ThrowExhausted[AllProvidersExhaustedException]
```

---

## 5. Enterprise RAG Pipeline

```mermaid
graph LR
    Doc[Document Upload: PDF/DOCX/TXT] --> Loader[DocumentLoader - PDFBox/POI]
    Loader --> Chunker[TextChunker - 500 chars / 50 overlap]
    Chunker --> Embedder[EmbeddingService - Gemini / Fallback]
    Embedder --> VectorStore[VectorStoreService - Cosine Index]
    
    Query[User Question] --> QueryProc[QueryProcessor - Intent & Keywords]
    QueryProc --> VectorStore
    VectorStore --> SearchResults[Top-K Similarity Matches]
    SearchResults --> Reranker[Reranker - Hybrid Score]
    Reranker --> Compressor[ContextCompressor]
    Compressor --> LlmManager
    LlmManager --> Answer[Answer with Citations & Confidence]
```

---

## 6. How to Run

### Local Maven Execution
```bash
cd backend-java-java
cp .env.example .env
./mvnw spring-boot:run
```

### Docker Execution
```bash
docker compose up --build
```

### Running Tests
```bash
cd backend-java-java
./mvnw clean test
```
All 28 unit and integration tests execute using an isolated H2 in-memory PostgreSQL-compatible database.
