package com.sohel.ailms.ai.workflow;

import lombok.Getter;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@Getter
public class AgentManager {

    private final CareerPlannerAgent careerPlannerAgent;
    private final SkillGapAgent skillGapAgent;
    private final CourseRecommendationAgent courseRecommendationAgent;
    private final AssessmentAgent assessmentAgent;
    private final EnrollmentAgent enrollmentAgent;
    private final KnowledgeAgent knowledgeAgent;
    private final CertificateAgent certificateAgent;
    private final DashboardInsightsAgent dashboardInsightsAgent;

    private final List<BaseAgent> allAgents;

    public AgentManager(
            CareerPlannerAgent careerPlannerAgent,
            SkillGapAgent skillGapAgent,
            CourseRecommendationAgent courseRecommendationAgent,
            AssessmentAgent assessmentAgent,
            EnrollmentAgent enrollmentAgent,
            KnowledgeAgent knowledgeAgent,
            CertificateAgent certificateAgent,
            DashboardInsightsAgent dashboardInsightsAgent
    ) {
        this.careerPlannerAgent = careerPlannerAgent;
        this.skillGapAgent = skillGapAgent;
        this.courseRecommendationAgent = courseRecommendationAgent;
        this.assessmentAgent = assessmentAgent;
        this.enrollmentAgent = enrollmentAgent;
        this.knowledgeAgent = knowledgeAgent;
        this.certificateAgent = certificateAgent;
        this.dashboardInsightsAgent = dashboardInsightsAgent;

        this.allAgents = List.of(
                careerPlannerAgent,
                skillGapAgent,
                courseRecommendationAgent,
                assessmentAgent,
                enrollmentAgent,
                knowledgeAgent,
                certificateAgent,
                dashboardInsightsAgent
        );
    }

    public static class RoutingResult {
        public final String intentName;
        public final String primaryAgentName;
        public final List<BaseAgent> agentsToRun;

        public RoutingResult(String intentName, String primaryAgentName, List<BaseAgent> agentsToRun) {
            this.intentName = intentName;
            this.primaryAgentName = primaryAgentName;
            this.agentsToRun = agentsToRun;
        }
    }

    public RoutingResult routeQuery(String query) {
        if (query == null) {
            query = "";
        }
        String q = query.toLowerCase();

        if (q.contains("skill") || q.contains("competenc") || q.contains("gap")) {
            return new RoutingResult(
                    "skill_assessment",
                    skillGapAgent.getName(),
                    List.of(skillGapAgent, courseRecommendationAgent, assessmentAgent)
            );
        } else if (q.contains("course") || q.contains("catalog") || q.contains("recommend") || q.contains("learn")) {
            return new RoutingResult(
                    "course_discovery",
                    courseRecommendationAgent.getName(),
                    List.of(courseRecommendationAgent, careerPlannerAgent, enrollmentAgent)
            );
        } else if (q.contains("policy") || q.contains("handbook") || q.contains("leave") || q.contains("document") || q.contains("rule")) {
            return new RoutingResult(
                    "knowledge_search",
                    knowledgeAgent.getName(),
                    List.of(knowledgeAgent)
            );
        } else if (q.contains("certificate") || q.contains("progress") || q.contains("status") || q.contains("dashboard")) {
            return new RoutingResult(
                    "progress_verification",
                    enrollmentAgent.getName(),
                    List.of(enrollmentAgent, certificateAgent, dashboardInsightsAgent)
            );
        } else {
            return new RoutingResult(
                    "career_transformation",
                    careerPlannerAgent.getName(),
                    List.of(
                            careerPlannerAgent,
                            skillGapAgent,
                            courseRecommendationAgent,
                            assessmentAgent,
                            enrollmentAgent,
                            dashboardInsightsAgent
                    )
            );
        }
    }
}
