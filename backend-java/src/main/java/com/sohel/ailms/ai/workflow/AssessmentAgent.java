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

        Map<String, Object> capstone = Map.of(
                "project_title", String.format("Production-Grade %s Capstone Microservice", goal),
                "description", "Design a high-throughput RESTful service with JWT authentication, PostgreSQL database migrations, Redis caching, and Docker containerization.",
                "evaluation_criteria", List.of(
                        "Clean architectural separation of controller, service, and repository layers",
                        "Async endpoint performance under 50ms latency",
                        "Strict Jakarta bean request/response validation",
                        "Comprehensive unit and integration test suite with Mockito"
                ),
                "readiness_score", "88% Ready"
        );

        context.set("assessment_project", capstone);
        double elapsed = System.currentTimeMillis() - start;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format("Formulated practical capstone evaluation project for '%s' and estimated learner technical readiness at 88%%.", goal))
                .structuredData(capstone)
                .toolCalls(List.of())
                .confidenceScore(90.0)
                .executionTimeMs(elapsed)
                .build();
    }
}
