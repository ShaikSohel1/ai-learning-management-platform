package com.sohel.ailms.ai.rag;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmbeddingService {

    private static final Logger log = LoggerFactory.getLogger(EmbeddingService.class);

    @Value("${ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.embedding-model:gemini-embedding-001}")
    private String embeddingModel;

    @Value("${ai.gemini.base-url:https://generativelanguage.googleapis.com/v1beta}")
    private String baseUrl;

    private static final int MAX_CACHE_ENTRIES = 2048;

    private final int embeddingDimension = 3072;
    private final Map<String, float[]> cache = Collections.synchronizedMap(
            new LinkedHashMap<>(256, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, float[]> eldest) {
                    return size() > MAX_CACHE_ENTRIES;
                }
            }
    );

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper objectMapper = JsonMapper.builder().build();

    public float[] getEmbedding(String text) {
        if (text == null) return new float[embeddingDimension];

        String textHash = md5Hex(text);
        float[] cached = cache.get(textHash);
        if (cached != null) {
            return cached;
        }

        if (geminiApiKey == null || geminiApiKey.isBlank()
                || "your_gemini_api_key_here".equals(geminiApiKey)
                || geminiApiKey.contains("_your_")) {
            float[] fallback = generateFallbackVector(text);
            cache.put(textHash, fallback);
            return fallback;
        }

        try {
            Map<String, Object> contentMap = Map.of("parts", List.of(Map.of("text", text.length() > 2048 ? text.substring(0, 2048) : text)));
            Map<String, Object> body = Map.of(
                    "model", "models/" + embeddingModel,
                    "content", contentMap
            );

            String jsonPayload = objectMapper.writeValueAsString(body);
            String url = String.format("%s/models/%s:embedContent", baseUrl, embeddingModel);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", geminiApiKey)
                    .timeout(Duration.ofSeconds(15))
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode values = root.path("embedding").path("values");
                if (values.isArray() && !values.isEmpty()) {
                    float[] vec = new float[values.size()];
                    for (int i = 0; i < values.size(); i++) {
                        vec[i] = (float) values.get(i).asDouble();
                    }
                    cache.put(textHash, vec);
                    return vec;
                }
            }
            log.warn("Gemini embedding API returned code {}. Falling back to deterministic vector.", response.statusCode());

        } catch (Exception ex) {
            log.warn("Failed to generate Gemini embedding vector: {}. Using offline fallback.", ex.getMessage());
        }

        float[] fallback = generateFallbackVector(text);
        cache.put(textHash, fallback);
        return fallback;
    }

    public List<float[]> getEmbeddingsBatch(List<String> texts) {
        List<float[]> results = new ArrayList<>();
        for (String t : texts) {
            results.add(getEmbedding(t));
        }
        return results;
    }

    public float[] generateFallbackVector(String text) {
        float[] vec = new float[embeddingDimension];
        int seed = Math.abs(text.hashCode());

        double sumSq = 0.0;
        for (int i = 0; i < embeddingDimension; i++) {
            float val = (float) Math.sin(seed + i * 0.1);
            vec[i] = val;
            sumSq += val * val;
        }

        float norm = (float) Math.sqrt(sumSq);
        if (norm > 0) {
            for (int i = 0; i < embeddingDimension; i++) {
                vec[i] /= norm;
            }
        }
        return vec;
    }

    public String getEmbeddingModel() {
        return embeddingModel;
    }

    private String md5Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            return String.valueOf(input.hashCode());
        }
    }
}
