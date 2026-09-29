package com.sohel.ailms.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProviderStatusResponse {

    private String provider;
    private String model;
    private Boolean healthy;

    @JsonProperty("fallback_models")
    @Builder.Default
    private List<String> fallbackModels = new ArrayList<>();

    @JsonProperty("current_model")
    private String currentModel;

    @JsonProperty("fallback_enabled")
    @Builder.Default
    private Boolean fallbackEnabled = true;

    @JsonProperty("available_models")
    @Builder.Default
    private List<String> availableModels = new ArrayList<>();

    @JsonProperty("engine_health")
    private String engineHealth;
}
