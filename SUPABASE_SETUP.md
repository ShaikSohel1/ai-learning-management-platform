# Supabase PostgreSQL Integration & Setup Guide

This guide details setting up **Supabase Serverless PostgreSQL** (compatible with any PostgreSQL 15+ host such as **Neon** or local Postgres) for **Tracepath**, powered by **Java 21 LTS** and **Spring Boot 4.2.0**.

---

## 🏗️ Overview

Supabase provides the managed PostgreSQL database, authentication services, and Row-Level Security (RLS) storage infrastructure for the platform.

```mermaid
graph TD
    SpringBoot[Spring Boot 4.2 Backend Application] -->|HikariCP Connection Pool :5432| SupabasePooler[Supabase Connection Pooler :5432]
    SupabasePooler --> Postgres[(PostgreSQL Serverless DB)]

    subgraph Security & Isolation
        Postgres --> Flyway[Flyway Migrations V1]
        Postgres --> RLS[Row-Level Security Policies]
        Postgres --> Tables[users, courses, enrollments, learning_paths, notifications]
    end
```

---

## 🛠️ Step-by-Step Setup

### Step 1: Create Supabase Project
1. Log in to [Supabase Console](https://supabase.com) and click **New Project**.
2. Set Project Name: `ai-learning-management-platform`.
3. Choose your nearest region (e.g. `ap-northeast-1`).
4. Generate and save a secure Database Password.

---

### Step 2: Retrieve API Keys & Connection Strings

In Supabase Dashboard under **Project Settings $\rightarrow$ Database**:
1. Copy **Connection String (Transaction Pooler or Direct)**:
   ```text
   jdbc:postgresql://aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?sslmode=require
   ```

In Supabase Dashboard under **Project Settings $\rightarrow$ API**:
2. Copy:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

---

### Step 3: Run Database Migrations

Database migrations are managed automatically through **Flyway**:

1. Migrations reside in `backend-java/src/main/resources/db/migration/V1__initial_schema.sql`.
2. When Spring Boot starts up with database credentials configured, Flyway runs automatically to provision all tables, sequences, foreign keys, and indexes.
3. Alternatively, you can run migrations directly via the Maven wrapper:
   ```bash
   cd backend-java
   ./mvnw flyway:migrate -Dflyway.url="jdbc:postgresql://..." -Dflyway.user="postgres" -Dflyway.password="..."
   ```

---

### Step 4: Configure Row-Level Security (RLS) Policies (Optional)

Run the following SQL snippet in the Supabase SQL Editor if enabling RLS policies:

```sql
-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own user record
CREATE POLICY "Users can select own row" ON users
    FOR SELECT USING (auth.uid() = id);

-- Enable RLS on enrollments
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own enrollments
CREATE POLICY "Users view own enrollments" ON enrollments
    FOR SELECT USING (auth.uid() = user_id);
```

---

### Step 5: Update `backend-java/.env`

Add your Supabase credentials to `backend-java/.env`:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=postgres.YOUR_PROJECT_REF
SPRING_DATASOURCE_PASSWORD=YOUR_SECURE_PASSWORD
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
