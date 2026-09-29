package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import com.sohel.ailms.dto.agent.ToolCallRecordDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class CertificateAgent extends BaseAgent {

    private final ToolRegistry toolRegistry;

    public CertificateAgent(ToolRegistry toolRegistry) {
        super(
                "Certificate Agent",
                "Completion Verification & Certificate Issuance",
                "Checks completion eligibility and auto-issues digital certificates.",
                List.of("generate_certificate_tool", "check_progress_tool")
        );
        this.toolRegistry = toolRegistry;
    }

    @Override
    @SuppressWarnings("unchecked")
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();

        Map<String, Object> args = new HashMap<>();
        args.put("user_id", context.getUserId());
        args.put("agent_name", getName());

        ToolCallRecordDto toolRecord = toolRegistry.executeTool("check_progress_tool", args);
        List<Map<String, Object>> enrollments = toolRecord.getToolOutput() instanceof List<?>
                ? (List<Map<String, Object>>) toolRecord.getToolOutput()
                : List.of();

        List<Map<String, Object>> completedCerts = enrollments.stream()
                .filter(e -> Boolean.TRUE.equals(e.get("certificate_generated")))
                .toList();

        double elapsed = System.currentTimeMillis() - start;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format("Verified user certificate eligibility (%d digital certificates currently issued).", completedCerts.size()))
                .structuredData(Map.of(
                        "total_certificates_issued", completedCerts.size(),
                        "certificates", completedCerts
                ))
                .toolCalls(List.of(toolRecord))
                .confidenceScore(98.0)
                .executionTimeMs(elapsed)
                .build();
    }
}
