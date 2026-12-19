<div align="center">
  <h1>Tracepath — AI Learning Platform</h1>
  <p><strong>AI-native enterprise learning platform with multi-provider LLM failover, grounded RAG knowledge search, and 8 autonomous study agents.</strong></p>

  [![Java](https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
  [![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
  [![Spring Security](https://img.shields.io/badge/Spring_Security-7.x-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)](https://spring.io/projects/spring-security)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B_(Supabase%2FNeon)-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
  [![React](https://img.shields.io/badge/React-18.3_Vite_5-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![Docker](https://img.shields.io/badge/Docker-Multi_Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
</div>

---

## Overview

**Tracepath** turns engineering curricula, internal manuals, and career goals into structured learning roadmaps, verified RAG answers, and measurable skill mastery.

- **Backend (`backend-java/`):** Java 21 LTS & **Spring Boot 4.2.0** (Spring Framework 7.1, Spring Security 7, Hibernate ORM 7.4, Tomcat 11) with Flyway database migrations, OpenAPI 3 (`springdoc-openapi 3.3.0`), and dual endpoint routing (`/path` and `/api/path`).
- **Frontend (`frontend/`):** React 18, Vite 5, and **Tailwind CSS v4** styled exclusively with utility classes and semantic Light/Dark/System tokens (`localStorage`-persisted), featuring `<AppShell />`, the geometric **"T"** `<Logo />` (`Space Grotesk` wordmark), interactive `<DotMatrixBackdrop />` canvas graphics, and memoized Recharts visualizations.

---

## Key Features

- **Curated Courses & My Learning:** Browse, search, and filter courses (`/courses`), track module completion (`tabular-nums`), and generate verifiable completion certificates (`/my-learning`).
- **AI Tutor & 8 Autonomous Agents (`/ai`):** Split-pane AI tutor workspace powered by `WorkflowEngine` and `LlmManager` with automatic failover across **Groq**, **Google Gemini**, and **OpenRouter**, plus `.ics` study calendar and `.csv` progress exports.
- **Enterprise RAG Knowledge Base (`/knowledge`):** Upload PDF, DOCX, and TXT files (parsed via Apache PDFBox & Apache POI), chunked into 500-character windows (50-char overlap), indexed in `InMemoryCosineVectorStore`, and queried with grounded citations.
- **Admin Console (`/admin`):** Role-guarded (`ADMIN`) system health telemetry, user directory, and API usage overview.
- **Light, Dark & System Themes:** Full low-glare Light mode and crisp near-black (`#08090a`) Dark mode synced via `ThemeContext` and `ThemeToggle`, plus `⌘K` command palette navigation.
- **Stateless JWT & Hardened Security:** HMAC-SHA256 JWT auth (`jjwt 0.13.0`), BCrypt hashing, sliding-window rate limiting (`RateLimitFilter`), CORS, and RBAC (`STUDENT`, `INSTRUCTOR`, `ADMIN`).

---

## Tech Stack

| Layer | Technologies & Versions |
| :--- | :--- |
| **Backend** | Java 21 LTS, Spring Boot `4.2.0`, Spring Framework `7.1.0`, Spring Security `7.x`, Spring Data JPA, Hibernate `7.4` |
| **Database & Migrations** | PostgreSQL 15+ (local, Supabase, or Neon), HikariCP, Flyway (`V1`–`V2`), H2 (tests) |
| **AI & Document Processing** | Groq (`llama-3.3-70b-versatile`), Google Gemini, OpenRouter, Apache PDFBox `3.0.4`, Apache POI `5.4.0` |
| **Auth & Observability** | JJWT `0.13.0` (`jjwt-gson`), Spring Boot Actuator, SpringDoc OpenAPI `3.3.0` (Swagger UI) |
| **Frontend** | React `18.3.1`, Vite `5.4.19`, Tailwind CSS `4.3.5`, React Router `7.18.1`, Recharts `3.10.1`, Framer Motion `12.42.2`, Lucide React, Axios |
| **Testing** | JUnit 5, Mockito, Spring Boot Test (`spring-boot-starter-webmvc-test`, `spring-boot-starter-security-test`), MockMvc, AssertJ (40 tests) |

---

## Frontend Routes

- **Public:** `/` (Landing), `/about` (About Tracepath), `/login` (Sign in / Register), `/forgot-password`, `/reset-password`
- **Authenticated (`<ProtectedRoute>` + `<AppShell />`):** `/dashboard`, `/courses`, `/my-learning`, `/ai`, `/knowledge`, `/admin` (`ADMIN` role)

---

## Local Setup

### 1. Prerequisites
- **Java 21 LTS** JDK
- **PostgreSQL 15+** (local instance, [Supabase](SUPABASE_SETUP.md), or Neon connection string)
- **Node.js 18+** & npm

### 2. Backend Setup (`http://localhost:8000`)
```bash
cd backend-java
cp .env.example .env
# Edit .env with DATABASE_URL, DATABASE_USERNAME, DATABASE_PASSWORD, JWT_SECRET, GROQ_API_KEY / GEMINI_API_KEY
./mvnw clean test
./mvnw spring-boot:run
```

- **Swagger UI:** `http://localhost:8000/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8000/v3/api-docs`
- **Actuator Health:** `http://localhost:8000/actuator/health`

### 3. Frontend Setup (`http://localhost:5173`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Build the production frontend bundle:
```bash
cd frontend
npm run build
```

### 4. Docker Compose
```bash
docker compose up --build
```

---

## Project Structure

```text
ai-learning-management-platform/
├── backend-java/                            # Java 21 / Spring Boot 4.2.0 Backend
│   ├── pom.xml                              # Maven dependencies & Boot 4.2.0 parent
│   ├── Dockerfile                           # Multi-stage Temurin 21 container build
│   ├── .env.example                         # Backend environment variable template
│   ├── src/main/java/com/sohel/ailms/
│   │   ├── AiLearningManagementApplication.java
│   │   ├── config/                          # SecurityConfig, CorsConfig, OpenApiConfig
│   │   ├── controller/                      # Auth, Course, Enrollment, AI, Agent, RAG, Notification, Admin, Health
│   │   ├── service/                         # Transactional business services
│   │   ├── repository/                      # Spring Data JPA repositories
│   │   ├── entity/                          # JPA entities
│   │   ├── dto/                             # Request/Response DTOs
│   │   ├── security/                        # JwtService, JwtAuthenticationFilter, RateLimitFilter, UserDetails
│   │   ├── exception/                       # GlobalExceptionHandler & custom exceptions
│   │   └── ai/                              # Multi-provider failover, RAG pipeline, 8 workflow agents
│   ├── src/main/resources/
│   │   ├── application.yml                  # Base YAML configuration
│   │   ├── application-dev.yml              # Dev profile
│   │   ├── application-prod.yml             # Prod profile
│   │   └── db/migration/                    # Flyway V1 & V2 SQL migrations
│   └── src/test/                            # 40 JUnit 5 & MockMvc tests (13 test classes)
├── frontend/                                # Tracepath React 18 + Vite + Tailwind CSS v4 Frontend
│   ├── public/favicon.svg                   # Geometric "T" SVG favicon
│   ├── src/
│   │   ├── components/                      # AppShell, Layout, Navbar, Sidebar, TopBar, Logo, DotMatrixBackdrop
│   │   ├── components/common/               # Button, Card, Badge, ChatPanel, ChartCard, ChartTooltip, PageHeader, ThemeToggle
│   │   ├── context/                         # AuthContext, ThemeContext
│   │   ├── hooks/                           # useAuth
│   │   ├── pages/                           # Landing, About, Login, Dashboard, Courses, MyLearning, AIAssistant, KnowledgeBase, AdminDashboard
│   │   ├── services/                        # Axios API service modules
│   │   ├── App.jsx                          # Route definitions & lazy loading
│   │   └── index.css                        # Tailwind CSS v4 @import & semantic Light/Dark @theme tokens
│   ├── .env.example                         # Frontend environment template
│   └── package.json                         # NPM scripts & dependencies ("tracepath")
├── docs/                                    # Architecture, API, RAG, Agents, Frontend, Backend, Contributing guides
├── DATABASE.md                              # Database schema & ERD
├── DEPLOYMENT.md                            # Production deployment guide
├── SECURITY.md                              # Security architecture & RBAC policies
├── SUPABASE_SETUP.md                        # Supabase PostgreSQL setup guide
└── MIGRATION_GUIDE.md                       # Legacy Python to Spring Boot migration notes
```

---

## Automated Testing

Run all 40 unit, security, and MockMvc integration tests (with isolated H2 PostgreSQL-compatibility mode):
```bash
cd backend-java
./mvnw clean test
```
