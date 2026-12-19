# Backend Spring Boot 4 Service Architecture

This document provides a technical specification of the **Tracepath** backend application, implemented with **Java 21 LTS** and **Spring Boot 4.2.0** (Spring Framework `7.1.0`, Spring Security `7.x`, Hibernate ORM `7.4`).

---

## 🏗️ Backend Module Organization

```text
backend-java/src/main/java/com/sohel/ailms/
├── AiLearningManagementApplication.java      # Application entry point & configuration bootstrap
├── config/                                  # Spring Configuration beans
│   ├── SecurityConfig.java                  # Spring Security 7 filter chain, RBAC, PasswordEncoder
│   ├── CorsConfig.java                      # Cross-Origin Resource Sharing policy
│   └── OpenApiConfig.java                   # OpenAPI 3 / Swagger documentation metadata
├── controller/                              # REST API Controllers (Dual routing: /path and /api/path)
│   ├── AuthController.java                  # Registration, Login, Current User (/auth, /api/auth)
│   ├── CourseController.java                # Course & Lesson catalog management
│   ├── EnrollmentController.java            # Enrollment state & completion verification
│   ├── AiController.java                    # AI chat, explanations, quizzes, learning paths
│   ├── KnowledgeController.java             # RAG document upload, query, and deletion
│   ├── AgentController.java                 # Multi-agent execution and workflows
│   ├── NotificationController.java          # User notification management
│   ├── AdminController.java                 # Administrative system metrics and analytics
│   └── HealthController.java                # Multi-provider AI health and readiness checks
├── service/                                 # Enterprise Business Logic & Transactions
│   ├── AuthService.java                     # Authentication, token generation, user creation
│   ├── CourseService.java                   # Course curriculum, lesson ordering
│   ├── EnrollmentService.java               # Enrollment lifecycle, certificate triggers
│   ├── AiService.java                       # AI orchestration facade
│   ├── RagService.java                      # RAG ingestion, retrieval, reranking, answer synthesis
│   ├── NotificationService.java             # System alerts and notifications
│   ├── AuditService.java                    # Security and action audit logging
│   ├── EmailService.java                    # Password reset email delivery
│   ├── CalendarService.java                 # Learning schedule events
│   └── ReportService.java                   # Administrative metrics aggregation
├── repository/                              # Spring Data JPA Repositories
│   ├── UserRepository.java                  # User queries with role/department filters
│   ├── CourseRepository.java                # Course search and instructor queries
│   ├── LessonRepository.java                # Lesson ordering queries
│   ├── EnrollmentRepository.java            # Composite queries with JOIN FETCH optimization
│   ├── CertificateRepository.java           # Certificate verification
│   ├── SkillRepository.java                 # Skill taxonomy
│   ├── EmployeeSkillRepository.java         # Skill level matrices
│   ├── LearningPathRepository.java          # Career path tracks
│   ├── NotificationRepository.java          # Unread/user-bound alerts
│   ├── AuditLogRepository.java              # System audit trail
│   └── PasswordResetTokenRepository.java    # SHA-256 token verification
├── entity/                                  # JPA Relational Entities
│   ├── User.java, Course.java, Lesson.java, Enrollment.java
│   ├── Certificate.java, Skill.java, EmployeeSkill.java
│   ├── LearningPath.java, LearningPathCourse.java
│   └── Notification.java, AuditLog.java, PasswordResetToken.java
├── dto/                                     # Request & Response Transfer Objects (Jackson snake_case)
├── security/                                # Security infrastructure
│   ├── JwtService.java                      # HMAC-SHA256 token generation & validation (JJWT 0.13)
│   ├── JwtAuthenticationFilter.java         # OncePerRequestFilter for Bearer token extraction
│   ├── RateLimitFilter.java                 # Sliding-window request rate limiter
│   ├── CustomUserDetails.java               # Spring Security UserDetails adapter
│   └── CustomUserDetailsService.java        # UserDetailsService bridge
├── exception/                               # Error handling
│   ├── GlobalExceptionHandler.java          # @ControllerAdvice mapping to standardized error JSON
│   ├── ResourceNotFoundException.java
│   ├── ConflictException.java
│   ├── BadRequestException.java
│   ├── UnauthorizedException.java
│   └── AllProvidersExhaustedException.java
└── ai/                                      # Autonomous AI & RAG Subsystem
    ├── provider/                            # Multi-provider LLM failover engine
    │   ├── AiProvider.java                  # Strategy interface
    │   ├── ProviderRegistry.java            # Active provider registry
    │   ├── LlmManager.java                  # Chain-of-responsibility failover orchestrator
    │   ├── GroqProvider.java                # Primary: Llama 3.3 70B
    │   ├── GeminiProvider.java              # Fallback 1: Gemini 2.0 Flash
    │   └── OpenRouterProvider.java          # Fallback 2: OpenRouter Gateway
    ├── rag/                                 # Enterprise RAG Pipeline
    │   ├── VectorStoreService.java          # Vector store abstraction
    │   ├── InMemoryCosineVectorStore.java   # Normalized cosine similarity index
    │   ├── DocumentLoader.java              # PDFBox (PDF) & POI (DOCX) text extractor
    │   ├── TextChunker.java                 # 500-char window / 50-char overlap chunker
    │   ├── EmbeddingService.java            # Dense vector embedding generation
    │   ├── QueryProcessor.java              # Query normalization and intent detection
    │   ├── Reranker.java                    # Hybrid score reranker
    │   └── ContextCompressor.java           # Context pruning
    └── workflow/                            # Multi-Agent Workflow Engine
        ├── WorkflowEngine.java              # Multi-turn execution loop
        ├── AgentManager.java                # Intelligent agent selector
        ├── ToolRegistry.java                # Action tools (course search, enrollment, etc.)
        ├── AgentMemoryStore.java            # Session context store
        └── agents/                          # 8 Specialized autonomous agents
```

---

## 🔐 Spring Boot Request Lifecycle & Filter Chain

```mermaid
graph TD
    ClientRequest[Incoming HTTP Request] --> CorsFilter[CorsFilter - Allowed Origins Validation]
    CorsFilter --> JwtFilter[JwtAuthenticationFilter - Extract & Validate Bearer Token]
    JwtFilter --> SecurityContext[Populate SecurityContextHolder with Authentication]
    SecurityContext --> DispatcherServlet[Spring DispatcherServlet]
    DispatcherServlet --> Controller[RestController - Route Matching]
    Controller --> Validation[Jakarta Bean Validation - @Valid]
    Validation --> Service[Transactional Service Execution - @Transactional]
    Service --> Repository[Spring Data JPA / Hibernate Query Execution]
    Repository --> Database[(Supabase PostgreSQL)]
    Controller --> GlobalExceptionHandler[@ControllerAdvice Error Handling on Exception]
    Controller --> JacksonSerializer[Jackson 3 ObjectMapper - Snake_case DTO Serializer]
```
