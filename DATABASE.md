# Database Schema & Persistence Specification

This document provides a comprehensive technical overview of the relational database schema and persistence layer supporting the **AI Learning Management Platform**.

The database runs on **PostgreSQL (Supabase / Self-Hosted / AWS RDS)** managed via **Flyway Versioned Migrations** and accessed through **Spring Data JPA / Hibernate 6.6** with full transactional integrity (`@Transactional`).

---

## 📊 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ ENROLLMENTS : "enrolls in"
    USERS ||--o{ LEARNING_PATHS : "owns"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "triggers"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    USERS ||--o{ EMPLOYEE_SKILLS : "possesses"
    USERS ||--o{ CERTIFICATES : "earns"
    USERS ||--o{ AI_RECOMMENDATIONS : "receives"

    COURSES ||--o{ LESSONS : "contains"
    COURSES ||--o{ ENROLLMENTS : "enrolled by"
    COURSES ||--o{ LEARNING_PATH_COURSES : "included in"
    COURSES ||--o{ CERTIFICATES : "issues"

    LEARNING_PATHS ||--o{ LEARNING_PATH_COURSES : "aggregates"
    SKILLS ||--o{ EMPLOYEE_SKILLS : "mapped to"

    USERS {
        int id PK
        string name
        string email UK
        string password
        string role
        string department
        string designation
        timestamp created_at
    }

    COURSES {
        int id PK
        string title
        string description
        string category
        int duration
        string difficulty
        int created_by FK
        timestamp created_at
    }

    ENROLLMENTS {
        int id PK
        int user_id FK
        int course_id FK
        string status
        int progress_percentage
        timestamp started_at
        timestamp completed_at
        boolean certificate_generated
        timestamp created_at
    }

    CERTIFICATES {
        int id PK
        int user_id FK
        int course_id FK
        string certificate_number UK
        timestamp issued_at
        string certificate_url
    }

    SKILLS {
        int id PK
        string name UK
        string category
    }

    EMPLOYEE_SKILLS {
        int id PK
        int user_id FK
        int skill_id FK
        int proficiency_level
    }

    LEARNING_PATHS {
        int id PK
        int user_id FK
        string title
        string description
        string target_role
        int estimated_weeks
        timestamp created_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        string title
        string message
        string type
        boolean is_read
        timestamp created_at
    }

    AUDIT_LOGS {
        int id PK
        int user_id FK
        string agent_name
        string tool_name
        double execution_time_ms
        string status
        timestamp created_at
    }

    PASSWORD_RESET_TOKENS {
        int id PK
        int user_id FK
        string token_hash UK
        timestamp expires_at
        boolean used
        timestamp created_at
    }
```

---

## 🗄️ JPA Entity Mapping & Table Details

### 1. `users` Table $\rightarrow$ `User.java`
- **Entity**: `com.sohel.ailms.entity.User`
- **Repository**: `UserRepository` (`findByEmail`, `existsByEmail`)
- **Primary Key**: `SERIAL / Integer`
- **Unique Constraint**: `email VARCHAR(255) UNIQUE NOT NULL`
- **Security**: Passwords hashed using Spring Security `BCryptPasswordEncoder` (10 rounds).

### 2. `courses` Table $\rightarrow$ `Course.java`
- **Entity**: `com.sohel.ailms.entity.Course`
- **Repository**: `CourseRepository`
- **Relationships**:
  - `@ManyToOne(fetch = FetchType.LAZY) User creator`
  - `@OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true) List<Lesson> lessons`
- **Query Optimization**: Parameterized filtering query `findCoursesFiltered(...)` preventing full-table scans.

### 3. `enrollments` Table $\rightarrow$ `Enrollment.java`
- **Entity**: `com.sohel.ailms.entity.Enrollment`
- **Repository**: `EnrollmentRepository`
- **Composite Uniqueness**: Composite unique constraint on `(user_id, course_id)` prevents duplicate enrollments.
- **Fetch Strategy**: `findByUserIdWithCourse` uses `JOIN FETCH` to eliminate N+1 queries.

### 4. `certificates` Table $\rightarrow$ `Certificate.java`
- **Entity**: `com.sohel.ailms.entity.Certificate`
- **Unique Identifier**: `certificate_number` (`CERT-{userId}-{courseId}-{hex}`)
- **Trigger**: Issued automatically when enrollment progress reaches 100%.

### 5. `skills` & `employee_skills` $\rightarrow$ `Skill.java`, `EmployeeSkill.java`
- Relational mapping of competency vectors and skill gaps (proficiency 1 to 5).

### 6. `audit_logs` $\rightarrow$ `AuditLog.java`
- Tracks administrative events, tool executions, and security audits with latency measurements.

---

## 🔄 Flyway Versioned Migration Strategy

In production, Hibernate DDL auto-generation is disabled:
```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate
  flyway:
    enabled: true
    locations: classpath:db/migration
```

### Initial Migration: `V1__initial_schema.sql`
Creates all 13 core relational tables, indexes, constraints, and initial mock data for immediate local development.
