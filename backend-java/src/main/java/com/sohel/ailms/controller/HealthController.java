package com.sohel.ailms.controller;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.ai.rag.VectorStoreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@Tag(name = "Health Monitoring", description = "System diagnostic health checks for database, AI engine, and vector store")
@RequiredArgsConstructor
public class HealthController {

    private static final Logger log = LoggerFactory.getLogger(HealthController.class);

    private final JdbcTemplate jdbcTemplate;
    private final LlmManager llmManager;
    private final VectorStoreService vectorStoreService;

    @GetMapping("/")
    @Operation(summary = "Platform home greeting")
    public Map<String, String> home() {
        return Map.of("message", "Welcome to AI Learning Management Platform");
    }

    @GetMapping("/health")
    @Operation(summary = "General application health status")
    public Map<String, String> getHealth() {
        return Map.of(
                "status", "HEALTHY",
                "service", "AI Learning Management Platform API (Spring Boot)",
                "version", "1.0.0"
        );
    }

    @GetMapping("/system/info")
    @Operation(summary = "Get active AI provider, model, and system status")
    public Map<String, Object> getSystemInfo() {
        Map<String, Object> h = llmManager.getHealthStatus();
        return Map.of(
                "provider", h.get("current_provider"),
                "model", h.get("current_model"),
                "status", h.get("failover_status")
        );
    }

    @GetMapping("/health/database")
    @Operation(summary = "PostgreSQL database connectivity check")
    public Map<String, Object> checkDatabaseHealth() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return Map.of(
                    "component", "PostgreSQL Database",
                    "status", "HEALTHY",
                    "message", "Database connection verified."
            );
        } catch (Exception e) {
            log.warn("Database health check failed: {}", e.getMessage());
            return Map.of(
                    "component", "PostgreSQL Database",
                    "status", "DEGRADED",
                    "error", "Database connection check failed"
            );
        }
    }

    @GetMapping("/health/ai")
    @Operation(summary = "Multi-Provider AI Engine connectivity check")
    public Map<String, Object> checkAiHealth() {
        return llmManager.getHealthStatus();
    }

    @GetMapping("/health/vector")
    @Operation(summary = "Vector store health check")
    public Map<String, Object> checkVectorStoreHealth() {
        return Map.of(
                "component", "InMemory / Cosine Vector Store",
                "status", "HEALTHY",
                "persisted_chunks", vectorStoreService.getTotalChunks(),
                "collection_name", vectorStoreService.getCollectionName()
        );
    }

    @GetMapping("/status")
    @Operation(summary = "Comprehensive system status dashboard")
    public Map<String, Object> getFullSystemStatus() {
        boolean dbOk = true;
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        } catch (Exception e) {
            dbOk = false;
        }

        Map<String, Object> h = llmManager.getHealthStatus();

        Map<String, Object> status = new HashMap<>();
        status.put("overall_status", dbOk ? "HEALTHY" : "DEGRADED");
        status.put("database", dbOk ? "HEALTHY" : "DEGRADED");
        status.put("vector_store", "HEALTHY");
        status.put("ai_engine", h.get("failover_status"));
        status.put("agents_platform", "HEALTHY");
        status.put("provider", h.get("current_provider"));
        status.put("model", h.get("current_model"));

        return status;
    }
}
