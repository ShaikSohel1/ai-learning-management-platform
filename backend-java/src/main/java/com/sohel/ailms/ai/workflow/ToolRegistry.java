package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.ToolCallRecordDto;
import com.sohel.ailms.dto.course.CourseResponse;
import com.sohel.ailms.dto.enrollment.EnrollmentResponse;
import com.sohel.ailms.dto.knowledge.KnowledgeAskResponse;
import com.sohel.ailms.service.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@RequiredArgsConstructor
public class ToolRegistry {

    private static final Logger log = LoggerFactory.getLogger(ToolRegistry.class);

    private final CourseService courseService;
    private final EnrollmentService enrollmentService;
    private final RagService ragService;
    private final AuditService auditService;

    public List<String> listTools() {
        return List.of(
                "course_search_tool",
                "enroll_course_tool",
                "check_progress_tool",
                "rag_knowledge_tool",
                "dashboard_stats_tool",
                "generate_certificate_tool"
        );
    }

    public ToolCallRecordDto executeTool(String toolName, Map<String, Object> arguments) {
        long start = System.currentTimeMillis();
        Object output = null;
        String status = "SUCCESS";

        Map<String, Object> safeArgs = arguments != null ? arguments : Map.of();
        Integer userId = parseIntArg(safeArgs, "user_id", 1);
        String agentName = parseStringArg(safeArgs, "agent_name", "Tool Execution");

        try {
            output = switch (toolName) {
                case "course_search_tool" -> {
                    String query = parseStringArg(safeArgs, "query", "");
                    List<CourseResponse> courses = courseService.getAllCourses(query, null, null, "id", 1, 10);
                    yield courses.stream().map(c -> Map.of(
                            "id", c.getId(),
                            "title", c.getTitle(),
                            "category", c.getCategory() != null ? c.getCategory() : "General",
                            "difficulty", c.getDifficulty() != null ? c.getDifficulty() : "Beginner",
                            "duration", c.getDuration() != null ? c.getDuration() : 10
                    )).toList();
                }

                case "check_progress_tool" -> {
                    List<EnrollmentResponse> enrollments = enrollmentService.getUserEnrollments(userId);
                    yield enrollments.stream().map(e -> Map.of(
                            "enrollment_id", e.getId(),
                            "course_id", e.getCourseId(),
                            "course_title", e.getCourse() != null ? e.getCourse().getTitle() : "Course",
                            "status", e.getStatus(),
                            "progress_percentage", e.getProgressPercentage(),
                            "certificate_generated", Boolean.TRUE.equals(e.getCertificateGenerated())
                    )).toList();
                }

                case "enroll_course_tool" -> {
                    Integer courseId = parseIntArg(safeArgs, "course_id", 1);
                    EnrollmentResponse en = enrollmentService.enrollUser(userId, courseId);
                    yield Map.of(
                            "enrollment_id", en.getId(),
                            "course_id", en.getCourseId(),
                            "status", en.getStatus(),
                            "message", "Successfully enrolled"
                    );
                }

                case "rag_knowledge_tool" -> {
                    String question = parseStringArg(safeArgs, "question", "");
                    KnowledgeAskResponse res = ragService.askQuestion(question, userId, "Learner", "learner@enterprise.com", "Engineering", 4, 0.3);
                    yield Map.of(
                            "answer", res.getAnswer(),
                            "confidence_score", res.getConfidenceScore(),
                            "rag_used", res.getRagUsed(),
                            "referenced_documents", res.getReferencedDocuments()
                    );
                }

                case "dashboard_stats_tool" -> {
                    List<EnrollmentResponse> enrollments = enrollmentService.getUserEnrollments(userId);
                    int total = enrollments.size();
                    long completed = enrollments.stream().filter(e -> "COMPLETED".equalsIgnoreCase(e.getStatus())).count();
                    long inProgress = enrollments.stream().filter(e -> "IN_PROGRESS".equalsIgnoreCase(e.getStatus())).count();
                    double avgProgress = enrollments.isEmpty() ? 0.0 :
                            enrollments.stream().mapToInt(EnrollmentResponse::getProgressPercentage).average().orElse(0.0);

                    String riskLevel = inProgress > 2 && avgProgress < 30.0 ? "HIGH" :
                            inProgress > 0 && avgProgress < 50.0 ? "MEDIUM" : "LOW";

                    yield Map.of(
                            "total_enrolled", total,
                            "completed", completed,
                            "in_progress", inProgress,
                            "avg_progress", Math.round(avgProgress),
                            "risk_level", riskLevel
                    );
                }

                case "generate_certificate_tool" -> {
                    Integer enrollmentId = parseIntArg(safeArgs, "enrollment_id", 1);
                    var cert = enrollmentService.getCertificateForEnrollment(enrollmentId, userId);
                    yield Map.of(
                            "certificate_number", cert.getCertificateNumber(),
                            "issued_at", cert.getIssuedAt() != null ? cert.getIssuedAt().toString() : "",
                            "url", cert.getCertificateUrl() != null ? cert.getCertificateUrl() : ""
                    );
                }

                default -> throw new IllegalArgumentException("Unknown tool: " + toolName);
            };

        } catch (Exception ex) {
            status = "FAILED";
            output = Map.of("error", ex.getMessage());
            log.error("Error executing tool '{}': {}", toolName, ex.getMessage());
        }

        double latencyMs = System.currentTimeMillis() - start;

        // Audit Logging
        try {
            auditService.logExecution(userId, agentName, toolName, latencyMs, status);
        } catch (Exception ex) {
            log.warn("Failed to write audit log: {}", ex.getMessage());
        }

        return ToolCallRecordDto.builder()
                .toolName(toolName)
                .toolInput(safeArgs)
                .toolOutput(output)
                .executionTimeMs(latencyMs)
                .build();
    }

    private Integer parseIntArg(Map<String, Object> args, String key, Integer defaultValue) {
        Object val = args.get(key);
        if (val == null) return defaultValue;
        if (val instanceof Number n) return n.intValue();
        try {
            return Integer.parseInt(val.toString().trim());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    private String parseStringArg(Map<String, Object> args, String key, String defaultValue) {
        Object val = args.get(key);
        return val != null ? val.toString() : defaultValue;
    }
}
