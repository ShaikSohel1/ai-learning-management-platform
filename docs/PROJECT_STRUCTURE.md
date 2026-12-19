# Tracepath Project Structure

The repository is organized into two main application tiers: the `frontend/` (**React 18.3 / Vite 5 / Tailwind CSS 4.3**) client application and the `backend-java/` (**Java 21 / Spring Boot 4.2.0**) service.

```text
ai-learning-management-platform/
│
├── backend-java/                            # Java 21 / Spring Boot 4.2.0 Backend
│   ├── pom.xml                              # Maven configuration & Spring Boot 4.2.0 dependencies
│   ├── Dockerfile                           # Multi-stage container build (Temurin 21)
│   ├── .env.example                         # Backend environment variables template
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/sohel/ailms/
│   │   │   │   ├── AiLearningManagementApplication.java
│   │   │   │   ├── config/                  # SecurityConfig, CorsConfig, OpenApiConfig
│   │   │   │   ├── controller/              # REST controllers (Dual routing: /path & /api/path)
│   │   │   │   ├── service/                 # Transactional business logic
│   │   │   │   ├── repository/              # Spring Data JPA repositories
│   │   │   │   ├── entity/                  # JPA relational entities
│   │   │   │   ├── dto/                     # Request/Response DTOs
│   │   │   │   ├── security/                # JwtService, JwtAuthenticationFilter, RateLimitFilter, UserDetails
│   │   │   │   ├── exception/               # GlobalExceptionHandler & custom exceptions
│   │   │   │   └── ai/
│   │   │   │       ├── provider/            # LlmManager, ProviderRegistry, Groq, Gemini, OpenRouter
│   │   │   │       ├── rag/                 # InMemoryCosineVectorStore, Chunker, Loader, Reranker
│   │   │   │       └── workflow/            # WorkflowEngine, AgentManager, ToolRegistry, 8 Agents
│   │   │   └── resources/
│   │   │       ├── application.yml          # Base YAML configuration
│   │   │       ├── application-dev.yml      # Development profile
│   │   │       ├── application-prod.yml     # Production profile
│   │   │       └── db/migration/            # Flyway V1 & V2 SQL migrations
│   │   └── test/
│   │       ├── java/com/sohel/ailms/        # 40 Automated tests (JUnit 5, MockMvc, AssertJ)
│   │       └── resources/application-test.yml # H2 in-memory DB test profile
│   └── mvnw, mvnw.cmd                       # Maven Wrapper (Maven 3.9)
│
├── frontend/                                # Tracepath React 18 + Vite 5 + Tailwind CSS v4 Client
│   ├── public/                              # Static assets (geometric "T" favicon.svg)
│   ├── src/
│   │   ├── components/                      # AppShell, Layout, Navbar, Sidebar, TopBar, Logo, DotMatrixBackdrop, CommandPalette
│   │   ├── components/common/               # Button, Card, Badge, ChatPanel, ChartCard, ChartTooltip, PageHeader, FeatureGrid, AuthLayout, ThemeToggle
│   │   ├── context/                         # AuthContext, ThemeContext (Light / Dark / System)
│   │   ├── hooks/                           # useAuth
│   │   ├── pages/                           # Landing, About, Login, ForgotPassword, ResetPassword, Dashboard, Courses, MyLearning, AIAssistant, KnowledgeBase, AdminDashboard, NotFound
│   │   ├── services/                        # Axios API service clients
│   │   ├── App.jsx                          # React Router v7 route definitions & lazy loading
│   │   ├── index.css                        # Tailwind CSS v4 @import & semantic Light/Dark @theme tokens
│   │   └── main.jsx                         # React DOM root
│   ├── .env.example                         # Frontend environment variables template
│   ├── package.json                         # NPM scripts & dependencies ("tracepath")
│   ├── vercel.json                          # Vercel SPA routing config
│   └── vite.config.js                       # Vite build & Tailwind plugin configuration
│
├── docs/                                    # Technical documentation suite
│   ├── api.md                               # REST endpoint guide
│   ├── api-reference.md                     # Detailed endpoint schemas
│   ├── architecture.md                      # System design docs
│   ├── AI_ASSISTANT.md                      # RAG & multi-agent workflow docs
│   ├── authentication.md                    # JWT & password reset flows
│   ├── backend.md                           # Spring Boot 4.2.0 architecture docs
│   ├── CONTRIBUTING.md                      # Contribution & style standards
│   ├── deployment.md                        # Cloud deployment overview
│   ├── frontend.md                          # React + Tailwind CSS design system docs
│   ├── provider-architecture.md             # Multi-provider AI failover docs
│   ├── rag.md                               # RAG pipeline details
│   ├── agents.md                            # Autonomous agents architecture
│   └── PROJECT_STRUCTURE.md                 # This file
│
├── docker-compose.yml                       # Multi-container Compose orchestration
├── README.md                                # Main repository landing page
├── DEPLOYMENT.md                            # Production deployment guides
├── DATABASE.md                              # Schema definitions & ERD
├── SECURITY.md                              # Security architecture & policies
├── SUPABASE_SETUP.md                        # Supabase PostgreSQL & Flyway setup
└── MIGRATION_GUIDE.md                       # Legacy Python to Spring Boot migration notes
```

### Key Conventions

- **Separation of Concerns (Backend):** Controllers (`controller/`) handle HTTP request validation and mapping, services (`service/`) handle business logic and transaction boundaries (`@Transactional`), and repositories (`repository/`) manage persistence via Spring Data JPA.
- **DTO Serialization:** Request/response payloads use dedicated DTO classes with `@JsonProperty` snake_case mappings matching the frontend client conventions.
- **Tailwind-Only Styling (Frontend):** All styling uses Tailwind CSS utility classes and semantic tokens defined in `frontend/src/index.css` (`--th-*` variables for Light/Dark modes), with reusable UI primitives under `src/components/common/`.
