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

@Component("openRouterProvider")
public class OpenRouterProvider implements AiProvider {

    private static final Logger log = LoggerFactory.getLogger(OpenRouterProvider.class);

    @Value("${ai.openrouter.api-key:}")
    private String apiKey;

    @Value("${ai.openrouter.models:meta-llama/llama-3.3-70b-instruct:free,deepseek/deepseek-r1:free}")
    private String modelsConfig;

    @Value("${ai.openrouter.base-url:https://openrouter.ai/api/v1}")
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
        return "OpenRouter";
    }

    @Override
    public List<String> getAvailableModels() {
        return Arrays.stream(modelsConfig.split(","))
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
        return models.isEmpty() ? "meta-llama/llama-3.3-70b-instruct:free" : models.get(0);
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
            throw new ProviderUnavailableException("OpenRouter API key is not configured");
        }

        Exception lastException = null;

        for (String model : candidateModels) {
            long start = System.currentTimeMillis();
            try {
                String text = callOpenRouterApi(model, request);
                double latency = System.currentTimeMillis() - start;
                this.activeModel = model;

                log.info("OpenRouter Provider SUCCESS: model={}, latency={}ms", model, latency);

                return AiResponse.builder()
                        .content(text)
                        .providerName(getProviderName())
                        .modelName(model)
                        .latencyMs(latency)
                        .build();

            } catch (Exception ex) {
                lastException = ex;
                double latency = System.currentTimeMillis() - start;
                log.warn("OpenRouter model '{}' failed after {}ms: {}", model, latency, ex.getMessage());
            }
        }

        throw new RuntimeException("All OpenRouter models failed. Last error: " + (lastException != null ? lastException.getMessage() : "Unknown"));
    }

    private String callOpenRouterApi(String model, AiRequest request) throws Exception {
        List<Map<String, String>> messages = new ArrayList<>();
        if (request.getSystemInstruction() != null && !request.getSystemInstruction().isBlank()) {
            messages.add(Map.of("role", "system", "content", request.getSystemInstruction()));
        }
        messages.add(Map.of("role", "user", "content", request.getPrompt()));

        Map<String, Object> body = new HashMap<>();
        body.put("model", model);
        body.put("messages", messages);
        body.put("temperature", 0.7);

        String jsonPayload = objectMapper.writeValueAsString(body);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(baseUrl + "/chat/completions"))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .header("HTTP-Referer", "https://github.com/ShaikSohel1/ai-learning-management-platform")
                .header("X-Title", "AI Learning Management Platform")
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
            throw new RuntimeException("No choice returned in OpenRouter response");
        } else {
            throw new RuntimeException("OpenRouter HTTP " + httpResponse.statusCode() + ": " + httpResponse.body());
        }
    }
}
