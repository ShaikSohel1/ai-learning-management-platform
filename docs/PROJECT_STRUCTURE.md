# Project Structure

The repository is organized into distinct, enterprise-grade tiers: the `frontend/` (React 19 / Vite) client application and the `backend-java/` (Java 21 / Spring Boot 3) backend service.

```text
ai-learning-management-platform/
│
├── backend-java/                            # ☕ Java 21 / Spring Boot 3 Backend
│   ├── pom.xml                              # Maven Configuration & Dependencies
│   ├── Dockerfile                           # Multi-Stage Container Build (Temurin 21)
│   ├── .env.example                         # Environment Variables Template
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/sohel/ailms/
│   │   │   │   ├── AiLearningManagementApplication.java
│   │   │   │   ├── config/                  # SecurityConfig, CorsConfig, OpenApiConfig
│   │   │   │   ├── controller/              # REST Controllers (Dual routing: /path & /api/path)
│   │   │   │   ├── service/                 # Transactional Business Logic
│   │   │   │   ├── repository/              # Spring Data JPA Repositories
│   │   │   │   ├── entity/                  # JPA Relational Entities
│   │   │   │   ├── dto/                     # Request/Response Transfer Objects
│   │   │   │   ├── security/                # JwtService, CustomUserDetails, AuthFilter
│   │   │   │   ├── exception/               # GlobalExceptionHandler & Custom Exceptions
│   │   │   │   └── ai/
│   │   │   │       ├── provider/            # LlmManager, ProviderRegistry, Groq, Gemini
│   │   │   │       ├── rag/                 # VectorStore, Chunker, Loader, Reranker
│   │   │   │       └── workflow/            # WorkflowEngine, AgentManager, 8 Agents
│   │   │   └── resources/
│   │   │       ├── application.yml          # Base Configuration
│   │   │       ├── application-dev.yml      # Development Profile
│   │   │       ├── application-prod.yml     # Production Profile
│   │   │       └── db/migration/            # Flyway V1 SQL Migrations
│   │   └── test/
│   │       ├── java/com/sohel/ailms/        # 28 Automated Tests (JUnit 5, MockMvc, AssertJ)
│   │       └── resources/application-test.yml # H2 In-Memory DB Test Profile
│   └── mvnw, mvnw.cmd                       # Maven Wrapper Executables
│
├── frontend/                                # ⚛️ React 19 + Vite Frontend Application
│   ├── public/                              # Static assets (Favicons, manifest)
│   ├── src/                                 # Source Code
│   │   ├── assets/                          # Images and SVGs
│   │   ├── components/                      # Reusable UI elements (TopBar, Sidebar, Modal)
│   │   ├── context/                         # React Contexts (AuthContext)
│   │   ├── pages/                           # Route-level components (Dashboard, AIAssistant, etc.)
│   │   ├── services/                        # Axios API clients
│   │   ├── App.jsx                          # Application entry and React Router
│   │   ├── index.css                        # Global CSS
│   │   └── main.jsx                         # React DOM binding
│   ├── package.json                         # NPM Scripts and dependencies
│   ├── vercel.json                          # Vercel deployment configuration
│   └── vite.config.js                       # Vite build configurations
│
├── docs/                                    # 📚 Comprehensive Documentation
│   ├── api.md                               # REST Endpoint docs
│   ├── architecture.md                      # System design docs
│   ├── AI_ASSISTANT.md                      # RAG and Agent docs
│   ├── backend.md                           # Spring Boot architecture docs
│   ├── provider-architecture.md             # Multi-Provider AI Failover docs
│   └── PROJECT_STRUCTURE.md                 # This file
│
├── docker-compose.yml                       # Multi-Container Compose Orchestration
├── README.md                                # Main repository landing page
├── DEPLOYMENT.md                            # Production deployment guides
├── DATABASE.md                              # Schema definitions and ERD
├── SECURITY.md                              # Security Architecture & Policies
├── SUPABASE_SETUP.md                        # Supabase & Flyway setup instructions
└── MIGRATION_GUIDE.md                       # Comprehensive Python to Java Migration Guide
```

### Key Conventions

- **Separation of Concerns (Backend)**: Controllers (`controller/`) handle HTTP request validation and mapping, services (`service/`) handle business logic and transaction boundaries (`@Transactional`), and repositories (`repository/`) manage persistence via Spring Data JPA.
- **DTO Immutability & Serialization**: All request/response payloads use dedicated DTO classes with `@JsonProperty` snake_case mappings matching the frontend client conventions.
- **Component Reusability (Frontend)**: Small, generic UI elements belong in `src/components/`, while page-specific assemblies belong in `src/pages/`.
