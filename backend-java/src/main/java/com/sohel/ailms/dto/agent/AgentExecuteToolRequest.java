package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentExecuteToolRequest {

    @NotBlank(message = "Tool name is required")
    @JsonProperty("tool_name")
    private String toolName;

    @Builder.Default
    private Map<String, Object> arguments = new HashMap<>();
}
