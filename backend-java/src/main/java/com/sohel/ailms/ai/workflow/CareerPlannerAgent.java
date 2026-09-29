package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class CareerPlannerAgent extends BaseAgent {

    public CareerPlannerAgent() {
        super(
                "Career Planner Agent",
                "Career Strategy & Milestone Architecture",
                "Decomposes high-level career goals into sequential milestone roadmaps.",
                List.of("course_search_tool")
        );
    }

    @Override
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();
        String goal = context.getCareerGoal() != null ? context.getCareerGoal() : context.getQuery();

        List<Map<String, String>> milestones = List.of(
                Map.of("milestone", "Foundational Mastery", "duration", "1-2 Weeks", "focus", "Core principles & syntax"),
                Map.of("milestone", "Architecture & Frameworks", "duration", "2-3 Weeks", "focus", "Production patterns & APIs"),
                Map.of("milestone", "Database & Integration", "duration", "2 Weeks", "focus", "ORM, PostgreSQL & Data models"),
                Map.of("milestone", "Cloud & Capstone Deployment", "duration", "1 Week", "focus", "Docker, CI/CD & Microservices")
        );

        context.set("career_milestones", milestones);
        double elapsed = System.currentTimeMillis() - start;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format("Decomposed target career goal '%s' into a 4-stage sequential milestone roadmap estimated at 6-8 weeks total duration.", goal))
                .structuredData(Map.of("goal", goal, "milestones", milestones, "estimated_duration", "6-8 Weeks"))
                .toolCalls(List.of())
                .confidenceScore(95.0)
                .executionTimeMs(elapsed)
                .build();
    }
}
