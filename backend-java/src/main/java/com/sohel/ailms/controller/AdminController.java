package com.sohel.ailms.controller;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.ai.workflow.AgentManager;
import com.sohel.ailms.dto.auth.UserResponse;
import com.sohel.ailms.dto.knowledge.KnowledgeAnalyticsResponse;
import com.sohel.ailms.entity.User;
import com.sohel.ailms.repository.*;
import com.sohel.ailms.service.RagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/admin", "/api/admin"})
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Dashboard", description = "Enterprise admin analytics, system statistics, and user management")
@RequiredArgsConstructor
public class AdminController {

    private static final Logger log = LoggerFactory.getLogger(AdminController.class);

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CertificateRepository certificateRepository;
    private final AuditLogRepository auditLogRepository;
    private final RagService ragService;
    private final LlmManager llmManager;
    private final AgentManager agentManager;
    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/stats")
    @Operation(summary = "Get global enterprise system statistics")
    public Map<String, Object> getAdminStats() {
        long totalUsers = userRepository.count();
        long totalCourses = courseRepository.count();
        long totalEnrollments = enrollmentRepository.count();
        long totalCertificates = certificateRepository.count();
        long auditLogsCount = auditLogRepository.count();

        KnowledgeAnalyticsResponse ragStats = ragService.getStatistics();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total_users", totalUsers);
        stats.put("total_courses", totalCourses);
        stats.put("total_enrollments", totalEnrollments);
        stats.put("total_certificates", totalCertificates);
        stats.put("knowledge_documents", ragStats.getTotalDocuments());
        stats.put("knowledge_chunks", ragStats.getTotalChunks());
        stats.put("knowledge_base_size", ragStats.getKnowledgeBaseSizeBytes());
        stats.put("audit_logs_count", auditLogsCount);
        stats.put("avg_rag_latency_ms", ragStats.getAvgResponseTimeMs());
        stats.put("avg_rag_confidence", ragStats.getAvgConfidenceScore());
        return stats;
    }

    @GetMapping("/users")
    @Operation(summary = "List registered platform users")
    public List<UserResponse> getAllUsers() {
        List<User> users = userRepository.findAll(PageRequest.of(0, 50)).getContent();
        return users.stream().map(u -> UserResponse.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .role(u.getRole())
                .department(u.getDepartment() != null ? u.getDepartment() : "Engineering")
                .designation(u.getDesignation() != null ? u.getDesignation() : "Learner")
                .isActive(true)
                .build()
        ).toList();
    }

    @GetMapping("/system-health")
    @Operation(summary = "Get system health & component statuses")
    public Map<String, Object> getAdminSystemHealth() {
        Map<String, Object> components = new HashMap<>();

        boolean dbHealthy = true;
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        } catch (Exception e) {
            dbHealthy = false;
            log.warn("Admin health check detected database degradation: {}", e.getMessage());
        }
        components.put("database", Map.of(
                "status", dbHealthy ? "HEALTHY" : "DEGRADED",
                "name", "PostgreSQL DB"
        ));

        components.put("vector_store", Map.of(
                "status", "HEALTHY",
                "name", "InMemory / Cosine Similarity Vector Store",
                "chunks", ragService.getStatistics().getTotalChunks()
        ));

        Map<String, Object> llmHealth = llmManager.getHealthStatus();
        boolean aiHealthy = "Operational".equalsIgnoreCase(String.valueOf(llmHealth.get("failover_status")));
        components.put("ai_engine", Map.of(
                "status", aiHealthy ? "HEALTHY" : "DEGRADED",
                "name", llmManager.getProviderName() + " (" + llmManager.getActiveModel() + ")"
        ));

        int agentCount = agentManager.getAllAgents().size();
        components.put("agent_orchestrator", Map.of(
                "status", agentCount > 0 ? "HEALTHY" : "DEGRADED",
                "agents", agentCount
        ));

        String overall = (dbHealthy && aiHealthy) ? "HEALTHY" : "DEGRADED";
        return Map.of(
                "overall", overall,
                "components", components
        );
    }
}
