package com.sohel.ailms.ai.provider;

import java.util.List;

public interface AiProvider {

    AiResponse generate(AiRequest request);

    String getProviderName();

    List<String> getAvailableModels();

    String getActiveModel();

    boolean isAvailable();

    boolean isHealthy();
}
