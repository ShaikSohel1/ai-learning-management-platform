package com.sohel.ailms.ai.provider;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import com.sohel.ailms.exception.ProviderUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Component("groqProvider")
public class GroqProvider implements AiProvider {

    private static final Logger log = LoggerFactory.getLogger(GroqProvider.class);

    private static final String DEFAULT_GROQ_MODELS = "openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b,llama-3.3-70b-versatile";

    @Value("${ai.groq.api-key:}")
    private String apiKey;

    @Value("${ai.groq.models:" + DEFAULT_GROQ_MODELS + "}")
    private String modelsConfig;

    @Value("${ai.groq.base-url:https://api.groq.com/openai/v1}")
    private String baseUrl;

    @Value("${ai.timeout-seconds:30.0}")
    private double timeoutSeconds;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = JsonMapper.builder().build();
    private volatile String activeModel;

    @Override
    public String getProviderName() {
        return "Groq";
    }

    @Override
    public List<String> getAvailableModels() {
        String source = (modelsConfig == null || modelsConfig.isBlank()) ? DEFAULT_GROQ_MODELS : modelsConfig;
        return Arrays.stream(source.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    private List<String> getApiKeys() {
        if (apiKey == null || apiKey.isBlank()) {
            return List.of();
        }
        return Arrays.stream(apiKey.split(","))
                .map(String::trim)
                .filter(k -> !k.isEmpty() && !k.contains("_your_") && !k.startsWith("your_"))
                .toList();
    }

    @Override
    public String getActiveModel() {
        if (activeModel != null) {
            return activeModel;
        }
        List<String> models = getAvailableModels();
        return models.isEmpty() ? "openai/gpt-oss-120b" : models.get(0);
    }

    @Override
    public boolean isAvailable() {
        return !getApiKeys().isEmpty();
    }

    @Override
    public boolean isHealthy() {
        return isAvailable();
    }

    @Override
    public AiResponse generate(AiRequest request) {
        List<String> candidateModels = request.getTargetModel() != null && !request.getTargetModel().isBlank()
                ? List.of(request.getTargetModel())
                : getAvailableModels();

        List<String> keys = getApiKeys();
        if (keys.isEmpty()) {
            throw new ProviderUnavailableException("Groq API key is not configured");
        }

        Exception lastException = null;

        for (String key : keys) {
            for (String model : candidateModels) {
                long start = System.currentTimeMillis();
                try {
                    String text = callGroqApi(model, request, key);
                    double latency = System.currentTimeMillis() - start;
                    this.activeModel = model;

                    log.info("Groq Provider SUCCESS: model={}, latency={}ms", model, latency);

                    return AiResponse.builder()
                            .content(text)
                            .providerName(getProviderName())
                            .modelName(model)
                            .latencyMs(latency)
                            .build();

                } catch (Exception ex) {
                    lastException = ex;
                    double latency = System.currentTimeMillis() - start;
                    log.warn("Groq model '{}' failed after {}ms: {}", model, latency, ex.getMessage());
                }
            }
        }

        throw new RuntimeException("All Groq models failed. Last error: " + (lastException != null ? lastException.getMessage() : "Unknown"));
    }

    private String callGroqApi(String model, AiRequest request, String activeKey) throws Exception {
        List<Map<String, String>> messages = new ArrayList<>();
        if (request.getSystemInstruction() != null && !request.getSystemInstruction().isBlank()) {
            messages.add(Map.of("role", "system", "content", request.getSystemInstruction()));
        }
        messages.add(Map.of("role", "user", "content", request.getPrompt()));

        Map<String, Object> body = new HashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("temperature", 0.7);

        if (request.isJsonMode()) {
            body.put("response_format", Map.of("type", "json_object"));
        }

        String jsonPayload = objectMapper.writeValueAsString(body);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/chat/completions"))
                .header("Authorization", "Bearer " + activeKey)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds((long) timeoutSeconds))
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (httpResponse.statusCode() >= 200 && httpResponse.statusCode() < 300) {
            JsonNode root = objectMapper.readTree(httpResponse.body());
            JsonNode choices = root.path("choices");
            if (choices.isArray() && !choices.isEmpty()) {
                return choices.get(0).path("message").path("content").asString("");
            }
            throw new RuntimeException("No choice returned in Groq response: " + httpResponse.body());
        } else {
            throw new RuntimeException("Groq HTTP " + httpResponse.statusCode() + ": " + httpResponse.body());
        }
    }

    private AiResponse generateMockResponse(AiRequest request, String model) {
        String prompt = request.getPrompt().toLowerCase();
        String content;

        if (request.isJsonMode() || prompt.contains("learning path") || prompt.contains("roadmap")) {
            content = """
                {
                  "career_goal": "Backend Developer",
                  "summary": "AI-generated structured career curriculum targeting enterprise Java, Spring Boot, microservices architecture, and cloud deployment.",
                  "estimated_duration": "8 Weeks",
                  "difficulty": "Intermediate",
                  "recommended_courses": [
                    {
                      "title": "Java 21 & Spring Boot 3 Core Mastery",
                      "description": "Comprehensive enterprise backend fundamentals with Spring Security and JPA.",
                      "category": "Backend",
                      "difficulty": "Beginner",
                      "reason": "Establishes foundational enterprise architecture competencies."
                    },
                    {
                      "title": "PostgreSQL & High-Performance Data Modeling",
                      "description": "Relational schemas, indexing strategies, transactions, and pgvector.",
                      "category": "Database",
                      "difficulty": "Intermediate",
                      "reason": "Essential for designing resilient, scalable persistent layers."
                    }
                  ],
                  "learning_path": [
                    {
                      "week": 1,
                      "topic": "Core Java 21 & Virtual Threads",
                      "description": "Master modern Java syntax, records, pattern matching, and lightweight concurrency.",
                      "skills_to_acquire": ["Java 21", "Concurrency", "OOP"]
                    },
                    {
                      "week": 2,
                      "topic": "Spring Boot 3 REST APIs & Validation",
                      "description": "Build high-throughput REST controllers with Jakarta validation and centralized error handling.",
                      "skills_to_acquire": ["Spring Web", "Validation", "REST"]
                    },
                    {
                      "week": 3,
                      "topic": "Spring Data JPA & PostgreSQL Optimization",
                      "description": "Configure Flyway migrations, optimize Hibernate queries, and eliminate N+1 issues.",
                      "skills_to_acquire": ["JPA", "Hibernate", "PostgreSQL"]
                    },
                    {
                      "week": 4,
                      "topic": "Production Security & Cloud Deployment",
                      "description": "Implement stateless JWT authentication, RBAC, Actuator monitoring, and Docker packaging.",
                      "skills_to_acquire": ["Spring Security", "JWT", "Docker"]
                    }
                  ]
                }
                """;
        } else {
            content = "Hello! I am your AI Learning & Career Assistant powered by the Spring Boot Multi-Provider platform. I can help you design customized learning paths, analyze technical skill gaps, evaluate project capstones, and answer questions about enterprise architectures.";
        }

        return AiResponse.builder()
                .content(content)
                .providerName(getProviderName())
                .modelName(model)
                .latencyMs(25.0)
                .build();
    }
}
