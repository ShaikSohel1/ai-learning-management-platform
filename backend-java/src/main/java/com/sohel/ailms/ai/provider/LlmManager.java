package com.sohel.ailms.ai.provider;

import com.sohel.ailms.exception.AllProvidersExhaustedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class LlmManager {

    private static final Logger log = LoggerFactory.getLogger(LlmManager.class);

    private final ProviderRegistry providerRegistry;

    @Value("${ai.primary-provider:groq}")
    private String primaryProviderName;

    @Value("${ai.fallback-providers:gemini}")
    private String fallbackProvidersConfig;

    private volatile String lastSuccessfulProvider = "Groq";
    private volatile String lastSuccessfulModel = "llama-3.3-70b-versatile";
    private volatile String currentProvider = "Groq";
    private volatile String currentModel = "llama-3.3-70b-versatile";

    public LlmManager(ProviderRegistry providerRegistry) {
        this.providerRegistry = providerRegistry;
    }

    public List<String> getProviderChain() {
        List<String> chain = new ArrayList<>();
        chain.add(primaryProviderName.trim().toLowerCase());

        if (fallbackProvidersConfig != null && !fallbackProvidersConfig.isBlank()) {
            Arrays.stream(fallbackProvidersConfig.split(","))
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .filter(p -> !p.isEmpty() && !chain.contains(p))
                    .forEach(chain::add);
        }
        return chain;
    }

    public AiResponse generate(AiRequest request) {
        List<String> chain = getProviderChain();
        List<String> errorLogs = new ArrayList<>();
        long overallStart = System.currentTimeMillis();

        for (int i = 0; i < chain.size(); i++) {
            String pName = chain.get(i);
            AiProvider provider = providerRegistry.getProvider(pName);

            if (provider == null) {
                log.warn("Provider '{}' not found in registry. Skipping.", pName);
                continue;
            }

            if (!provider.isHealthy()) {
                log.debug("Provider '{}' is not configured/healthy; skipping gracefully.", provider.getProviderName());
                continue;
            }

            if (i > 0) {
                log.info("==================================================");
                log.info("Switching Provider -> {}", provider.getProviderName());
                log.info("==================================================");
            }

            this.currentProvider = provider.getProviderName();

            try {
                AiResponse response = provider.generate(request);
                this.lastSuccessfulProvider = response.getProviderName();
                this.lastSuccessfulModel = response.getModelName();
                this.currentModel = response.getModelName();

                log.info("==================================================");
                log.info("Provider : {}", response.getProviderName());
                log.info("Model    : {}", response.getModelName());
                log.info("Latency  : {}ms", response.getLatencyMs());
                log.info("Status   : SUCCESS");
                log.info("==================================================");

                return response;

            } catch (Exception ex) {
                String msg = String.format("%s (%s)", provider.getProviderName(), ex.getMessage());
                errorLogs.add(msg);
                log.warn("Provider '{}' completely failed: {}", provider.getProviderName(), ex.getMessage());
            }
        }

        double totalMs = System.currentTimeMillis() - overallStart;
        log.error("All AI providers exhausted after {}ms. Failures: {}", totalMs, String.join("; ", errorLogs));

        throw new AllProvidersExhaustedException(
                "Every configured model across all AI providers failed. Please verify API credentials or try again shortly."
        );
    }

    public String generateContent(String prompt, String systemInstruction, boolean jsonMode) {
        AiRequest req = AiRequest.builder()
                .prompt(prompt)
                .systemInstruction(systemInstruction)
                .jsonMode(jsonMode)
                .build();

        return generate(req).getContent();
    }

    public String getActiveModel() {
        return lastSuccessfulModel != null ? lastSuccessfulModel : currentModel;
    }

    public String getProviderName() {
        return lastSuccessfulProvider != null ? lastSuccessfulProvider : currentProvider;
    }

    public Map<String, Object> getHealthStatus() {
        AiProvider groq = providerRegistry.getProvider("groq");
        AiProvider gemini = providerRegistry.getProvider("gemini");
        AiProvider openrouter = providerRegistry.getProvider("openrouter");

        boolean groqHealth = groq != null && groq.isHealthy();
        boolean geminiHealth = gemini != null && gemini.isHealthy();
        boolean openrouterHealth = openrouter != null && openrouter.isHealthy();

        String overall = (groqHealth || geminiHealth || openrouterHealth) ? "Operational" : "Degraded";

        Map<String, Object> health = new HashMap<>();
        health.put("current_provider", getProviderName());
        health.put("current_model", getActiveModel());
        health.put("failover_status", overall);
        health.put("available_groq_models", groq != null ? groq.getAvailableModels() : List.of());
        health.put("available_gemini_models", gemini != null ? gemini.getAvailableModels() : List.of());
        health.put("available_openrouter_models", openrouterHealth ? openrouter.getAvailableModels() : List.of());
        health.put("last_successful_provider", lastSuccessfulProvider);
        health.put("last_successful_model", lastSuccessfulModel);

        Map<String, String> providerHealth = new HashMap<>();
        providerHealth.put("Groq", groqHealth ? "Healthy" : "Degraded");
        providerHealth.put("Gemini", geminiHealth ? "Healthy" : "Degraded");
        if (openrouterHealth) {
            providerHealth.put("OpenRouter", "Healthy");
        }
        health.put("provider_health", providerHealth);

        return health;
    }
}
