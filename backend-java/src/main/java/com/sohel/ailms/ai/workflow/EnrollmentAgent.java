package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import com.sohel.ailms.dto.agent.ToolCallRecordDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class EnrollmentAgent extends BaseAgent {

    private final ToolRegistry toolRegistry;

    public EnrollmentAgent(ToolRegistry toolRegistry) {
        super(
                "Enrollment Agent",
                "Automated Enrollment & Active Progress Management",
                "Interacts with Enrollment APIs to enroll users and verify active progress.",
                List.of("enroll_course_tool", "check_progress_tool")
        );
        this.toolRegistry = toolRegistry;
    }

    @Override
    @SuppressWarnings("unchecked")
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();
        List<ToolCallRecordDto> toolRecords = new ArrayList<>();

        Map<String, Object> progArgs = new HashMap<>();
        progArgs.put("user_id", context.getUserId());
        progArgs.put("agent_name", getName());

        ToolCallRecordDto progRecord = toolRegistry.executeTool("check_progress_tool", progArgs);
        toolRecords.add(progRecord);

        List<Map<String, Object>> activeEnrollments = progRecord.getToolOutput() instanceof List<?>
                ? (List<Map<String, Object>>) progRecord.getToolOutput()
                : List.of();

        Object autoEnrolled = null;
        if (context.getQuery() != null && context.getQuery().toLowerCase().contains("enroll")) {
            List<Map<String, Object>> recs = context.getOrDefault("recommended_courses", List.of());
            Integer targetId = !recs.isEmpty() ? (Integer) recs.get(0).get("course_id") : 1;

            Map<String, Object> enrollArgs = new HashMap<>();
            enrollArgs.put("user_id", context.getUserId());
            enrollArgs.put("course_id", targetId);
            enrollArgs.put("agent_name", getName());

            ToolCallRecordDto enrollRecord = toolRegistry.executeTool("enroll_course_tool", enrollArgs);
            toolRecords.add(enrollRecord);
            autoEnrolled = enrollRecord.getToolOutput();
        }

        double elapsed = System.currentTimeMillis() - start;

        String reasoning = String.format("Active user enrollment state verified (%d courses currently enrolled).", activeEnrollments.size());
        if (autoEnrolled != null) {
            reasoning += " Auto-enrolled in targeted course.";
        }

        Map<String, Object> structured = new HashMap<>();
        structured.put("active_enrollments_count", activeEnrollments.size());
        structured.put("auto_enrolled", autoEnrolled);
        structured.put("enrollments", activeEnrollments);

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(reasoning)
                .structuredData(structured)
                .toolCalls(toolRecords)
                .confidenceScore(96.0)
                .executionTimeMs(elapsed)
                .build();
    }
}
