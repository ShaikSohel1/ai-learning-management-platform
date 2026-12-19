package com.sohel.ailms.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.dto.ai.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AiService {

    private static final Logger log = LoggerFactory.getLogger(AiService.class);

    private final LlmManager llmManager;
    private final ObjectMapper objectMapper = JsonMapper.builder().build();

    // In-memory conversation history: userId -> List of message pairs
    private final Map<Integer, List<Map<String, String>>> conversationStore = new ConcurrentHashMap<>();

    public LearningPathResponse generateLearningPath(String careerGoal, List<String> currentSkills) {
        log.info("Generating AI learning path for goal='{}', skills={}", careerGoal, currentSkills);

        String systemInstruction = """
            You are a Principal Software Architect and AI Technical Educator.
            Generate a comprehensive, career-focused learning path in JSON format.
            You must return a valid JSON object matching this schema:
            {
              "career_goal": string,
              "summary": string,
              "estimated_duration": string,
              "difficulty": string,
              "recommended_courses": [
                {
                  "title": string,
                  "description": string,
                  "category": string,
                  "difficulty": string,
                  "reason": string
                }
              ],
              "learning_path": [
                {
                  "week": integer,
                  "topic": string,
                  "description": string,
                  "skills_to_acquire": [string]
                }
              ]
            }
            Do not enclose in markdown blocks. Return only pure JSON.
            """;

        String userPrompt = String.format("""
            TARGET ROLE: %s
            CURRENT SKILLS: %s
            
            Analyze the candidate's existing capabilities, identify critical competency gaps, and build a structured milestone roadmap with recommended courses.
            """, careerGoal, String.join(", ", currentSkills));

        String rawOutput = llmManager.generateContent(userPrompt, systemInstruction, true);
        String cleaned = cleanJsonMarkdown(rawOutput);

        try {
            JsonNode root = objectMapper.readTree(cleaned);

            List<RecommendedCourseDto> courses = new ArrayList<>();
            JsonNode coursesNode = root.path("recommended_courses");
            if (coursesNode.isArray()) {
                for (JsonNode c : coursesNode) {
                    courses.add(RecommendedCourseDto.builder()
                            .title(c.path("title").asString("Recommended Course"))
                            .description(c.path("description").asString(""))
                            .category(c.path("category").asString("General"))
                            .difficulty(c.path("difficulty").asString("Beginner"))
                            .reason(c.path("reason").asString("Addresses competency gaps"))
                            .build());
                }
            }

            List<RoadmapStepDto> steps = new ArrayList<>();
            JsonNode stepsNode = root.path("learning_path");
            if (stepsNode.isArray()) {
                int defaultWeek = 1;
                for (JsonNode s : stepsNode) {
                    List<String> skills = new ArrayList<>();
                    if (s.path("skills_to_acquire").isArray()) {
                        for (JsonNode sk : s.path("skills_to_acquire")) {
                            skills.add(sk.asString(""));
                        }
                    }

                    steps.add(RoadmapStepDto.builder()
                            .week(s.path("week").asInt(defaultWeek++))
                            .topic(s.path("topic").asString("Milestone Topic"))
                            .description(s.path("description").asString(""))
                            .skillsToAcquire(skills)
                            .build());
                }
            }

            return LearningPathResponse.builder()
                    .careerGoal(root.path("career_goal").asString(careerGoal))
                    .summary(root.path("summary").asString("Personalized AI Learning Roadmap"))
                    .estimatedDuration(root.path("estimated_duration").asString("6-8 Weeks"))
                    .difficulty(root.path("difficulty").asString("Intermediate"))
                    .recommendedCourses(courses)
                    .learningPath(steps)
                    .build();

        } catch (Exception ex) {
            log.warn("Failed to parse LLM JSON output for learning path: {}. Falling back to default structured template.", ex.getMessage());
            return buildFallbackPath(careerGoal, currentSkills);
        }
    }

    public AIChatResponse chatWithAssistant(
            Integer userId,
            String message,
            String careerGoal,
            List<String> currentSkills
    ) {
        List<Map<String, String>> history = conversationStore.computeIfAbsent(
                userId, k -> Collections.synchronizedList(new ArrayList<>())
        );

        StringBuilder historyContext = new StringBuilder();
        synchronized (history) {
            for (Map<String, String> entry : history) {
                historyContext.append(entry.get("role").toUpperCase()).append(": ").append(entry.get("content")).append("\n");
            }
        }

        String systemInstruction = """
            You are an expert AI Career Mentor and Enterprise Software Engineering Advisor.
            Answer questions concisely, professionally, and authoritatively. Provide code snippets, architectural advice, and study recommendations where relevant.
            """;

        String userPrompt = String.format("""
            CONTEXT:
            Target Career Goal: %s
            Current Skills: %s
            Conversation History:
            %s
            
            USER MESSAGE:
            %s
            """,
                careerGoal != null ? careerGoal : "Software Engineer",
                currentSkills != null ? String.join(", ", currentSkills) : "Java, SQL",
                historyContext.toString(),
                message
        );

        String reply = llmManager.generateContent(userPrompt, systemInstruction, false);

        int historyLength;
        synchronized (history) {
            history.add(Map.of("role", "user", "content", message));
            history.add(Map.of("role", "assistant", "content", reply));

            while (history.size() > 20) {
                history.remove(0);
            }
            historyLength = history.size();
        }

        return AIChatResponse.builder()
                .response(reply)
                .historyLength(historyLength)
                .build();
    }

    public void clearUserHistory(Integer userId) {
        conversationStore.remove(userId);
        log.info("Cleared conversation memory for user ID {}", userId);
    }

    private String cleanJsonMarkdown(String raw) {
        if (raw == null) return "{}";
        String cleaned = raw.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.substring(7).trim();
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3).trim();
        }
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3).trim();
        }
        return cleaned;
    }

    private LearningPathResponse buildFallbackPath(String careerGoal, List<String> currentSkills) {
        List<RecommendedCourseDto> recs = List.of(
                RecommendedCourseDto.builder()
                        .title("Java 21 Enterprise System Architecture")
                        .description("Modern Java features, virtual threads, and Spring Boot 3.")
                        .category("Backend")
                        .difficulty("Intermediate")
                        .reason("Provides foundation for target role " + careerGoal)
                        .build(),
                RecommendedCourseDto.builder()
                        .title("PostgreSQL & Relational Data Engineering")
                        .description("Indexing, transactions, schema migrations, and pgvector.")
                        .category("Database")
                        .difficulty("Intermediate")
                        .reason("Fulfills data tier scalability requirements")
                        .build()
        );

        List<RoadmapStepDto> steps = List.of(
                RoadmapStepDto.builder()
                        .week(1)
                        .topic("Language Fundamentals & Concurrency")
                        .description("Master Java 21 syntax, records, and virtual threads.")
                        .skillsToAcquire(List.of("Java 21", "OOP"))
                        .build(),
                RoadmapStepDto.builder()
                        .week(2)
                        .topic("Spring Boot 3 RESTful Services")
                        .description("Build modular controllers, service layer, and global exception handlers.")
                        .skillsToAcquire(List.of("Spring Web", "Validation"))
                        .build(),
                RoadmapStepDto.builder()
                        .week(3)
                        .topic("Data Persistence with JPA & Hibernate")
                        .description("Implement repositories, entity relationships, and Flyway migrations.")
                        .skillsToAcquire(List.of("Spring Data JPA", "PostgreSQL"))
                        .build(),
                RoadmapStepDto.builder()
                        .week(4)
                        .topic("Security, Testing & Cloud Deployment")
                        .description("Secure endpoints with JWT and Spring Security, write JUnit tests, and containerize with Docker.")
                        .skillsToAcquire(List.of("Spring Security", "JWT", "Docker"))
                        .build()
        );

        return LearningPathResponse.builder()
                .careerGoal(careerGoal)
                .summary("Structured career transition curriculum designed for " + careerGoal)
                .estimatedDuration("6-8 Weeks")
                .difficulty("Intermediate")
                .recommendedCourses(recs)
                .learningPath(steps)
                .build();
    }
}
