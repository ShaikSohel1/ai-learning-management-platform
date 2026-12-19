package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.dto.agent.AgentChatResponse;
import com.sohel.ailms.dto.agent.AgentStepResultDto;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class WorkflowEngine {

    private static final Logger log = LoggerFactory.getLogger(WorkflowEngine.class);

    private final AgentManager agentManager;
    private final AgentMemoryStore agentMemoryStore;
    private final LlmManager llmManager;

    public AgentChatResponse executeWorkflow(
            Integer userId,
            String userName,
            String userEmail,
            String userRole,
            String query,
            String careerGoal,
            List<String> currentSkills
    ) {
        long startTime = System.currentTimeMillis();

        // Step 1: Intelligent routing
        AgentManager.RoutingResult routing = agentManager.routeQuery(query);

        // Step 2: Initialize Context
        AgentContext context = AgentContext.builder()
                .userId(userId)
                .userName(userName != null ? userName : "Learner")
                .userEmail(userEmail != null ? userEmail : "learner@enterprise.com")
                .userRole(userRole != null ? userRole : "User")
                .query(query)
                .careerGoal(careerGoal != null ? careerGoal : "Software Engineer")
                .currentSkills(currentSkills != null ? currentSkills : List.of())
                .build();

        log.info("Executing Agentic Workflow intent='{}' with {} specialized agents for user_id={}",
                routing.intentName, routing.agentsToRun.size(), userId);

        List<AgentStepResultDto> stepResults = new ArrayList<>();

        // Step 3: Sequential agent execution
        for (BaseAgent agent : routing.agentsToRun) {
            try {
                AgentStepResultDto stepResult = agent.execute(context);
                stepResults.add(stepResult);

                agentMemoryStore.recordDecision(
                        userId,
                        agent.getName(),
                        stepResult.getReasoning(),
                        stepResult.getStructuredData()
                );
            } catch (Exception ex) {
                log.error("Error executing agent '{}': {}", agent.getName(), ex.getMessage());
            }
        }

        // Step 4: Synthesize Final Executive Summary via LLM
        double totalTimeMs = System.currentTimeMillis() - startTime;
        double overallConfidence = stepResults.isEmpty() ? 90.0 :
                Math.round(stepResults.stream().mapToDouble(AgentStepResultDto::getConfidenceScore).average().orElse(90.0) * 10.0) / 10.0;

        List<String> summaries = stepResults.stream()
                .map(r -> "• [" + r.getAgentName() + "]: " + r.getReasoning())
                .toList();

        String systemInstruction = """
            You are the Lead Enterprise Multi-Agent Orchestrator.
            Synthesize the outputs of all collaborating specialized AI agents into a polished, professional executive summary.
            Highlight key career goals, skill gaps, course recommendations, and next action steps clearly.
            """;

        String prompt = String.format("""
            USER QUERY / GOAL: %s
            CAREER ROLE TARGET: %s
            COLLABORATING AGENT OUTPUTS:
            %s
            
            INSTRUCTIONS:
            Provide a cohesive, encouraging, structured final executive answer.
            """, query, context.getCareerGoal(), String.join("\n", summaries));

        String finalSummary = llmManager.generateContent(prompt, systemInstruction, false);

        // Recommended 1-click action
        Map<String, Object> recAction = null;
        List<Map<String, Object>> recCourses = context.get("recommended_courses");
        if (recCourses != null && !recCourses.isEmpty()) {
            Map<String, Object> first = recCourses.get(0);
            Object courseId = first.get("course_id");
            Object titleObj = first.get("title");
            String courseTitle = titleObj != null ? titleObj.toString() : "Recommended Course";
            if (courseId != null) {
                Map<String, Object> actionMap = new HashMap<>();
                actionMap.put("action_type", "ENROLL");
                actionMap.put("course_id", courseId);
                actionMap.put("course_title", courseTitle);
                actionMap.put("label", "🎓 Enroll Now in " + courseTitle);
                recAction = actionMap;
            }
        }

        return AgentChatResponse.builder()
                .userQuery(query)
                .workflowIntent(routing.intentName)
                .activeAgent(routing.primaryAgentName)
                .overallConfidence(overallConfidence)
                .totalExecutionTimeMs(totalTimeMs)
                .finalSummary(finalSummary)
                .steps(stepResults)
                .recommendedAction(recAction)
                .build();
    }
}
