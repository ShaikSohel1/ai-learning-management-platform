package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class AssessmentAgent extends BaseAgent {

    public AssessmentAgent() {
        super(
                "Assessment Agent",
                "Readiness Evaluation & Project Prompts",
                "Generates practical evaluation projects and readiness assessments.",
                List.of()
        );
    }

    @Override
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();
        String goal = context.getCareerGoal() != null ? context.getCareerGoal() : "Software Engineer";
        double gapPercentage = context.get("gap_percentage") instanceof Number n ? n.doubleValue() : 0.0;
        long readinessPct = Math.max(0L, Math.min(100L, Math.round(100.0 - gapPercentage)));

        Map<String, Object> capstone = Map.of(
                "project_title", String.format("Production-Grade %s Capstone Microservice", goal),
                "description", "Design a high-throughput RESTful service with JWT authentication, PostgreSQL database migrations, Redis caching, and Docker containerization.",
                "evaluation_criteria", List.of(
                        "Clean architectural separation of controller, service, and repository layers",
                        "Async endpoint performance under 50ms latency",
                        "Strict Jakarta bean request/response validation",
                        "Comprehensive unit and integration test suite with Mockito"
                ),
                "readiness_score", String.format("%d%% Role Match", readinessPct),
                "competency_gap_percentage", gapPercentage
        );

        context.set("assessment_project", capstone);
        double elapsed = System.currentTimeMillis() - start;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format(
                        "Formulated practical capstone evaluation project for '%s'. Role-specific technical readiness is %d%% (derived from %.1f%% competency gap).",
                        goal, readinessPct, gapPercentage
                ))
                .structuredData(capstone)
                .toolCalls(List.of())
                .confidenceScore(90.0)
                .executionTimeMs(elapsed)
                .build();
    }
}
