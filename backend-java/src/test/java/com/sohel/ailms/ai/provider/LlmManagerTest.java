package com.sohel.ailms.ai.provider;

import com.sohel.ailms.exception.AllProvidersExhaustedException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LlmManagerTest {

    @Mock
    private AiProvider groqProvider;

    @Mock
    private AiProvider geminiProvider;

    @Mock
    private AiProvider openRouterProvider;

    private ProviderRegistry providerRegistry;
    private LlmManager llmManager;

    @BeforeEach
    void setUp() {
        when(groqProvider.getProviderName()).thenReturn("groq");
        when(geminiProvider.getProviderName()).thenReturn("gemini");
        when(openRouterProvider.getProviderName()).thenReturn("openrouter");

        providerRegistry = new ProviderRegistry(List.of(groqProvider, geminiProvider, openRouterProvider));
        llmManager = new LlmManager(providerRegistry);

        ReflectionTestUtils.setField(llmManager, "primaryProviderName", "groq");
        ReflectionTestUtils.setField(llmManager, "fallbackProvidersConfig", "gemini,openrouter");
    }

    @Test
    @DisplayName("Primary provider succeeds and returns response immediately without failover")
    void generate_PrimarySucceeds() {
        AiRequest request = AiRequest.builder()
                .prompt("Generate a learning plan for Python")
                .systemInstruction("You are an expert tutor.")
                .build();

        AiResponse successResponse = AiResponse.builder()
                .content("Python roadmap created")
                .providerName("groq")
                .modelName("llama-3.3-70b-versatile")
                .build();

        when(groqProvider.generate(any(AiRequest.class))).thenReturn(successResponse);

        AiResponse response = llmManager.generate(request);

        assertThat(response).isNotNull();
        assertThat(response.getContent()).isEqualTo("Python roadmap created");
        assertThat(response.getProviderName()).isEqualTo("groq");

        verify(groqProvider, times(1)).generate(request);
        verify(geminiProvider, never()).generate(any());
        verify(openRouterProvider, never()).generate(any());
    }

    @Test
    @DisplayName("Primary provider fails, automatically fails over to secondary provider")
    void generate_PrimaryFails_FailsOverToSecondary() {
        AiRequest request = AiRequest.builder()
                .prompt("Explain Microservices Architecture")
                .build();

        AiResponse fallbackResponse = AiResponse.builder()
                .content("Microservices architecture divides systems into decoupled services")
                .providerName("gemini")
                .modelName("gemini-2.0-flash")
                .build();

        when(groqProvider.generate(any(AiRequest.class))).thenThrow(new RuntimeException("Groq rate limit 429"));
        when(geminiProvider.generate(any(AiRequest.class))).thenReturn(fallbackResponse);

        AiResponse response = llmManager.generate(request);

        assertThat(response).isNotNull();
        assertThat(response.getContent()).contains("Microservices architecture");
        assertThat(response.getProviderName()).isEqualTo("gemini");

        verify(groqProvider, times(1)).generate(request);
        verify(geminiProvider, times(1)).generate(request);
        verify(openRouterProvider, never()).generate(any());
    }

    @Test
    @DisplayName("All providers fail, throws AllProvidersExhaustedException with failure log")
    void generate_AllProvidersFail_ThrowsExhaustedException() {
        AiRequest request = AiRequest.builder()
                .prompt("Test prompt")
                .build();

        when(groqProvider.generate(any(AiRequest.class))).thenThrow(new RuntimeException("Groq down"));
        when(geminiProvider.generate(any(AiRequest.class))).thenThrow(new RuntimeException("Gemini quota exceeded"));
        when(openRouterProvider.generate(any(AiRequest.class))).thenThrow(new RuntimeException("OpenRouter timeout"));

        assertThatThrownBy(() -> llmManager.generate(request))
                .isInstanceOf(AllProvidersExhaustedException.class)
                .hasMessageContaining("all AI providers failed");

        verify(groqProvider, times(1)).generate(request);
        verify(geminiProvider, times(1)).generate(request);
        verify(openRouterProvider, times(1)).generate(request);
    }
}
