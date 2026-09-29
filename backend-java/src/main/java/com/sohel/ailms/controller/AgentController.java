package com.sohel.ailms.controller;

import com.sohel.ailms.ai.workflow.AgentManager;
import com.sohel.ailms.ai.workflow.AgentMemoryStore;
import com.sohel.ailms.ai.workflow.ToolRegistry;
import com.sohel.ailms.ai.workflow.WorkflowEngine;
import com.sohel.ailms.dto.agent.*;
import com.sohel.ailms.entity.AuditLog;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.AuditService;
import com.sohel.ailms.service.CalendarService;
import com.sohel.ailms.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/agents", "/api/agents"})
@Tag(name = "Agentic AI Platform", description = "Multi-agent collaborative pipelines, tool execution, and audit trail")
@RequiredArgsConstructor
public class AgentController {

    private final WorkflowEngine workflowEngine;
    private final AgentManager agentManager;
    private final ToolRegistry toolRegistry;
    private final AgentMemoryStore agentMemoryStore;
    private final AuditService auditService;
    private final CalendarService calendarService;
    private final ReportService reportService;

    @PostMapping("/chat")
    @Operation(summary = "Process user query via Multi-Agent Collaborative Platform")
    public AgentChatResponse agentChat(
            @Valid @RequestBody AgentChatRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        String userName = userDetails != null ? userDetails.getName() : "Enterprise Learner";
        String email = userDetails != null ? userDetails.getUsername() : "learner@enterprise.com";
        String role = userDetails != null ? userDetails.getRole() : "User";

        return workflowEngine.executeWorkflow(
                userId,
                userName,
                email,
                role,
                payload.getMessage(),
                payload.getCareerGoal(),
                payload.getCurrentSkills()
        );
    }

    @PostMapping("/workflow")
    @Operation(summary = "Execute specific multi-agent pipeline workflow")
    public AgentChatResponse executeWorkflow(
            @Valid @RequestBody AgentWorkflowRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        String userName = userDetails != null ? userDetails.getName() : "Enterprise Learner";
        String email = userDetails != null ? userDetails.getUsername() : "learner@enterprise.com";
        String role = userDetails != null ? userDetails.getRole() : "User";

        String query = String.format("Execute pipeline '%s' for target role '%s'", payload.getPipelineType(), payload.getCareerGoal());

        return workflowEngine.executeWorkflow(
                userId,
                userName,
                email,
                role,
                query,
                payload.getCareerGoal(),
                payload.getCurrentSkills()
        );
    }

    @GetMapping("/status")
    @Operation(summary = "Get status of all specialized platform agents")
    public AgentSystemStatusResponse getAgentsStatus() {
        var agents = agentManager.getAllAgents();
        List<AgentStatusInfo> statusList = agents.stream()
                .map(a -> AgentStatusInfo.builder()
                        .agentName(a.getName())
                        .role(a.getRole())
                        .description(a.getDescription())
                        .availableTools(a.getTools())
                        .build())
                .toList();

        return AgentSystemStatusResponse.builder()
                .status("ACTIVE")
                .totalAgents(agents.size())
                .agents(statusList)
                .registeredToolsCount(toolRegistry.listTools().size())
                .build();
    }

    @GetMapping("/tools")
    @Operation(summary = "List available executable tools in Tool Registry")
    public Map<String, Object> listAvailableTools() {
        List<String> tools = toolRegistry.listTools();
        return Map.of(
                "tools_count", tools.size(),
                "tools", tools
        );
    }

    @PostMapping("/execute")
    @Operation(summary = "Execute direct tool call")
    public ToolCallRecordDto executeDirectTool(
            @Valid @RequestBody AgentExecuteToolRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Map<String, Object> args = new HashMap<>(payload.getArguments() != null ? payload.getArguments() : Map.of());
        args.put("user_id", userDetails != null ? userDetails.getId() : 1);
        args.put("agent_name", "Direct Tool Calling");

        return toolRegistry.executeTool(payload.getToolName(), args);
    }

    @GetMapping("/history")
    @Operation(summary = "Get user agent memory decision history logs")
    public List<Map<String, Object>> getUserAgentHistory(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        return agentMemoryStore.getMemorySummary(userId);
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Get user agent tool execution audit logs")
    public List<Map<String, Object>> getAuditLogs(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        List<AuditLog> logs = auditService.getUserAuditLogs(userId);

        return logs.stream().map(l -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", l.getId());
            map.put("user_id", l.getUser() != null ? l.getUser().getId() : userId);
            map.put("agent_name", l.getAgentName());
            map.put("tool_name", l.getToolName());
            map.put("status", l.getStatus());
            map.put("execution_time_ms", l.getExecutionTimeMs());
            map.put("timestamp", l.getCreatedAt() != null ? l.getCreatedAt().toString() : "");
            return map;
        }).toList();
    }

    @GetMapping("/calendar/export-ics")
    @Operation(summary = "Export iCalendar (.ics) study plan file")
    public ResponseEntity<String> exportIcs(
            @RequestParam(value = "course_title", defaultValue = "Backend Architecture") String courseTitle,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        String userName = userDetails != null ? userDetails.getName() : "Learner";
        String icsContent = calendarService.exportIcsCalendar(courseTitle, userName);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=study_schedule.ics")
                .contentType(MediaType.parseMediaType("text/calendar"))
                .body(icsContent);
    }

    @GetMapping("/reports/progress-csv")
    @Operation(summary = "Export Learning Progress CSV report")
    public ResponseEntity<String> exportProgressCsv(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        String userName = userDetails != null ? userDetails.getName() : "Learner";
        String csvContent = reportService.generateProgressCsv(userId, userName);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=learning_progress_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvContent);
    }
}
