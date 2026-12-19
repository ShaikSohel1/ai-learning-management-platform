package com.sohel.ailms.controller;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.dto.ai.*;
import com.sohel.ailms.exception.UnauthorizedException;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/ai", "/api/ai"})
@Tag(name = "AI Assistant", description = "Personalized learning path generation, conversational assistant, and multi-provider status")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;
    private final LlmManager llmManager;

    @PostMapping("/learning-path")
    @Operation(summary = "Generate structured career learning path & recommendations")
    public LearningPathResponse generateLearningPath(
            @Valid @RequestBody LearningPathRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        requireUser(userDetails);
        return aiService.generateLearningPath(payload.getCareerGoal(), payload.getCurrentSkills());
    }

    @PostMapping("/chat")
    @Operation(summary = "Multi-turn AI Assistant Chat with conversation memory")
    public AIChatResponse chatWithAssistant(
            @Valid @RequestBody AIChatRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Integer userId = requireUser(userDetails).getId();
        return aiService.chatWithAssistant(userId, payload.getMessage(), payload.getCareerGoal(), payload.getCurrentSkills());
    }

    @DeleteMapping("/history")
    @Operation(summary = "Clear user conversation memory history")
    public Map<String, Object> clearChatHistory(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = requireUser(userDetails).getId();
        aiService.clearUserHistory(userId);
        return Map.of(
                "success", true,
                "message", "Conversation history cleared successfully.",
                "user_id", userId
        );
    }

    private CustomUserDetails requireUser(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return userDetails;
    }

    @GetMapping("/provider-status")
    @Operation(summary = "Get active AI provider status, model, health, and fallbacks")
    public ProviderStatusResponse getAiProviderStatus() {
        Map<String, Object> health = llmManager.getHealthStatus();
        return ProviderStatusResponse.builder()
                .provider((String) health.get("current_provider"))
                .model((String) health.get("current_model"))
                .healthy("Operational".equalsIgnoreCase((String) health.get("failover_status")))
                .fallbackModels(List.of("gemini-2.5-flash", "meta-llama/llama-3.3-70b-instruct:free"))
                .build();
    }

    @GetMapping("/model-status")
    @Operation(summary = "Get runtime discovered AI model registry and fallback status")
    public ProviderStatusResponse getAiModelStatus() {
        Map<String, Object> health = llmManager.getHealthStatus();
        String currentModel = (String) health.get("current_model");
        return ProviderStatusResponse.builder()
                .provider((String) health.get("current_provider"))
                .currentModel(currentModel)
                .fallbackEnabled(true)
                .availableModels(List.of(currentModel, "gemini-2.5-flash", "meta-llama/llama-3.3-70b-instruct:free"))
                .engineHealth((String) health.get("failover_status"))
                .build();
    }
}
