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

@Component("geminiProvider")
public class GeminiProvider implements AiProvider {

    private static final Logger log = LoggerFactory.getLogger(GeminiProvider.class);

    private static final String DEFAULT_GEMINI_MODELS = "gemini-3.5-flash-lite,gemini-3.8-flash";

    @Value("${ai.gemini.api-key:}")
    private String apiKey;

    @Value("${ai.gemini.models:" + DEFAULT_GEMINI_MODELS + "}")
    private String modelsConfig;

    @Value("${ai.gemini.base-url:https://generativelanguage.googleapis.com/v1beta}")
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
        return "Gemini";
    }

    @Override
    public List<String> getAvailableModels() {
        String source = (modelsConfig == null || modelsConfig.isBlank()) ? DEFAULT_GEMINI_MODELS : modelsConfig;
        return Arrays.stream(source.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    @Override
    public String getActiveModel() {
        if (activeModel != null) {
            return activeModel;
        }
        List<String> models = getAvailableModels();
        return models.isEmpty() ? "gemini-3.5-flash-lite" : models.get(0);
    }

    @Override
    public boolean isAvailable() {
        return apiKey != null && !apiKey.isBlank() && !apiKey.contains("_your_") && !apiKey.startsWith("your_");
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

        if (!isAvailable()) {
            throw new ProviderUnavailableException("Gemini API key is not configured");
        }

        Exception lastException = null;

        for (String rawModel : candidateModels) {
            String cleanModel = rawModel.replace("models/", "");
            long start = System.currentTimeMillis();
            try {
                String text = callGeminiApi(cleanModel, request);
                double latency = System.currentTimeMillis() - start;
                this.activeModel = cleanModel;

                log.info("Gemini Provider SUCCESS: model={}, latency={}ms", cleanModel, latency);

                return AiResponse.builder()
                        .content(text)
                        .providerName(getProviderName())
                        .modelName(cleanModel)
                        .latencyMs(latency)
                        .build();

            } catch (Exception ex) {
                lastException = ex;
                double latency = System.currentTimeMillis() - start;
                log.warn("Gemini model '{}' failed after {}ms: {}", cleanModel, latency, ex.getMessage());
            }
        }

        throw new RuntimeException("All Gemini models failed. Last error: " + (lastException != null ? lastException.getMessage() : "Unknown"));
    }

    private String callGeminiApi(String model, AiRequest request) throws Exception {
        Map<String, Object> body = new HashMap<>();

        List<Map<String, Object>> contents = new ArrayList<>();
        contents.add(Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", request.getPrompt()))
        ));
        body.put("contents", contents);

        if (request.getSystemInstruction() != null && !request.getSystemInstruction().isBlank()) {
            body.put("systemInstruction", Map.of(
                    "parts", List.of(Map.of("text", request.getSystemInstruction()))
            ));
        }

        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", 0.7);
        if (request.isJsonMode()) {
            generationConfig.put("responseMimeType", "application/json");
        }
        body.put("generationConfig", generationConfig);

        String jsonPayload = objectMapper.writeValueAsString(body);
        String url = String.format("%s/models/%s:generateContent", baseUrl, model);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .timeout(Duration.ofSeconds((long) timeoutSeconds))
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                .build();

        HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (httpResponse.statusCode() >= 200 && httpResponse.statusCode() < 300) {
            JsonNode root = objectMapper.readTree(httpResponse.body());
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && !candidates.isEmpty()) {
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray() && !parts.isEmpty()) {
                    return parts.get(0).path("text").asString("");
                }
            }
            throw new RuntimeException("Empty candidates in Gemini response: " + httpResponse.body());
        } else {
            int statusCode = httpResponse.statusCode();
            log.warn("Gemini API error: model='{}', status={}", model, statusCode);
            throw new RuntimeException("Gemini HTTP " + statusCode + " for model '" + model + "': " + httpResponse.body());
        }
    }

    private AiResponse generateMockResponse(AiRequest request, String model) {
        String content = request.isJsonMode()
                ? "{\"career_goal\":\"Java Backend Architect\",\"summary\":\"Personalized multi-tier learning roadmap\",\"estimated_duration\":\"6 Weeks\",\"difficulty\":\"Advanced\",\"recommended_courses\":[],\"learning_path\":[]}"
                : "Hello from Gemini AI Provider! Fallback mode is active.";

        return AiResponse.builder()
                .content(content)
                .providerName(getProviderName())
                .modelName(model)
                .latencyMs(30.0)
                .build();
    }
}
