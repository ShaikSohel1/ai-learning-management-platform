package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.dto.agent.AgentChatResponse;
import com.sohel.ailms.dto.agent.ToolCallRecordDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WorkflowEngineTest {

    @Mock
    private LlmManager llmManager;

    private ToolRegistry toolRegistry;
    private AgentManager agentManager;
    private AgentMemoryStore memoryStore;
    private WorkflowEngine workflowEngine;

    @BeforeEach
    void setUp() {
        toolRegistry = mock(ToolRegistry.class);
        memoryStore = new AgentMemoryStore();

        org.mockito.Mockito.lenient().when(toolRegistry.executeTool(anyString(), any())).thenReturn(
                ToolCallRecordDto.builder()
                        .toolName("mock_tool")
                        .toolOutput(List.of())
                        .executionTimeMs(5.0)
                        .build()
        );

        CareerPlannerAgent careerAgent = new CareerPlannerAgent();
        SkillGapAgent skillGapAgent = new SkillGapAgent();
        CourseRecommendationAgent courseAgent = new CourseRecommendationAgent(toolRegistry);
        AssessmentAgent assessmentAgent = new AssessmentAgent();
        EnrollmentAgent enrollmentAgent = new EnrollmentAgent(toolRegistry);
        KnowledgeAgent knowledgeAgent = new KnowledgeAgent(toolRegistry);
        CertificateAgent certificateAgent = new CertificateAgent(toolRegistry);
        DashboardInsightsAgent dashboardInsightsAgent = new DashboardInsightsAgent(toolRegistry);

        agentManager = new AgentManager(
                careerAgent,
                skillGapAgent,
                courseAgent,
                assessmentAgent,
                enrollmentAgent,
                knowledgeAgent,
                certificateAgent,
                dashboardInsightsAgent
        );

        workflowEngine = new WorkflowEngine(agentManager, memoryStore, llmManager);
    }

    @Test
    @DisplayName("AgentManager should register all 8 specialized agents and route queries accurately")
    void agentManager_RoutesQuery() {
        assertThat(agentManager.getAllAgents()).hasSize(8);

        AgentManager.RoutingResult routingSkill = agentManager.routeQuery("What skills are missing for my role?");
        assertThat(routingSkill.intentName).isEqualTo("skill_assessment");
        assertThat(routingSkill.agentsToRun).isNotEmpty();

        AgentManager.RoutingResult routingCourse = agentManager.routeQuery("Find best courses for Java");
        assertThat(routingCourse.intentName).isEqualTo("course_discovery");

        AgentManager.RoutingResult routingCareer = agentManager.routeQuery("I want a career transformation plan to become a Principal Cloud Architect");
        assertThat(routingCareer.intentName).isEqualTo("career_transformation");
    }

    @Test
    @DisplayName("WorkflowEngine should execute multi-agent workflow and generate synthesized response")
    void workflowEngine_ExecutesWorkflow() {
        when(llmManager.generateContent(anyString(), anyString(), org.mockito.ArgumentMatchers.eq(false)))
                .thenReturn("Phase 1: Master Kubernetes. Phase 2: Design distributed high-availability systems.");

        AgentChatResponse response = workflowEngine.executeWorkflow(
                1,
                "Alex",
                "alex@corp.com",
                "User",
                "I want a career transformation roadmap to become a Principal Engineer",
                "Principal Engineer",
                List.of("Java", "Spring")
        );

        assertThat(response).isNotNull();
        assertThat(response.getFinalSummary()).contains("Master Kubernetes");
        assertThat(response.getSteps()).isNotEmpty();
        assertThat(response.getWorkflowIntent()).isEqualTo("career_transformation");
    }
}
