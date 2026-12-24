package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class SkillGapAgent extends BaseAgent {

    public SkillGapAgent() {
        super(
                "Skill Gap Agent",
                "Competency & Tech Stack Gap Analysis",
                "Evaluates candidate existing skills against target role requirements.",
                List.of()
        );
    }

    @Override
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();
        List<String> userSkills = context.getCurrentSkills() != null ? context.getCurrentSkills() : List.of();
        Set<String> currentLower = new HashSet<>();
        for (String s : userSkills) {
            currentLower.add(s.toLowerCase());
        }

        List<String> requiredTech = List.of("java", "spring boot", "postgresql", "docker", "jwt auth", "rest api", "system design");
        List<String> missing = new ArrayList<>();
        for (String tech : requiredTech) {
            if (!currentLower.contains(tech)) {
                missing.add(capitalize(tech));
            }
        }

        List<String> possessed = userSkills.stream().map(this::capitalize).toList();
        double gapPercentage = Math.round(((double) missing.size() / requiredTech.size()) * 1000.0) / 10.0;

        context.set("missing_skills", missing);
        context.set("possessed_skills", possessed);
        context.set("gap_percentage", gapPercentage);

        double elapsed = System.currentTimeMillis() - start;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format("Identified %d missing core technical competencies required for '%s'. Current competency gap: %.1f%%.",
                        missing.size(), context.getCareerGoal(), gapPercentage))
                .structuredData(Map.of(
                        "possessed_skills", possessed,
                        "missing_skills", missing,
                        "gap_percentage", gapPercentage,
                        "priority_learning", missing.isEmpty() ? List.of("Advanced System Architecture") : missing.subList(0, Math.min(3, missing.size()))
                ))
                .toolCalls(List.of())
                .confidenceScore(92.0)
                .executionTimeMs(elapsed)
                .build();
    }

    private String capitalize(String text) {
        if (text == null || text.isEmpty()) return "";
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }
}
