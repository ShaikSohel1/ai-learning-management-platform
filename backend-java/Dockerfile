# ==============================================================================
# Multi-Stage Dockerfile for AI Learning Management Platform (Java 21 / Spring Boot 3)
# Stage 1: Build JAR using Maven
# Stage 2: Minimal Distroless / Temurin JRE Runtime
# ==============================================================================

# ----------------- Stage 1: Build -----------------
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /build

# Copy Maven Wrapper and POM first to leverage Docker layer caching
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x ./mvnw

# Pre-fetch Maven dependencies in a cached layer
RUN ./mvnw dependency:go-offline -B

# Copy source code and resources
COPY src ./src

# Package production executable JAR without running tests (tests run in CI)
RUN ./mvnw clean package -DskipTests -B

# ----------------- Stage 2: Runtime -----------------
FROM eclipse-temurin:21-jre-alpine AS runner

WORKDIR /app

# Add unprivileged system user for production container security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Create upload directory with proper permissions
RUN mkdir -p /app/uploads && chown -R appuser:appgroup /app

# Copy JAR from builder stage
COPY --from=builder --chown=appuser:appgroup /build/target/*.jar /app/app.jar

USER appuser

# Expose default port
EXPOSE 8000

# Performance and memory tuned JVM flags for containerized Spring Boot
ENV JAVA_OPTS="-XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -XX:+ExitOnOutOfMemoryError -Djava.security.egd=file:/dev/./urandom"
ENV SPRING_PROFILES_ACTIVE="prod"

# Healthcheck targeting Actuator health endpoint (supports platform PORT or default 8000)
HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD sh -c 'wget --no-verbose --tries=1 --spider "http://localhost:${PORT:-${SERVER_PORT:-8000}}/actuator/health" || exit 1'

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
