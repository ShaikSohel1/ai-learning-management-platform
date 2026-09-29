package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ToolCallRecordDto {

    @JsonProperty("tool_name")
    private String toolName;

    @JsonProperty("tool_input")
    @Builder.Default
    private Map<String, Object> toolInput = new HashMap<>();

    @JsonProperty("tool_output")
    private Object toolOutput;

    @JsonProperty("execution_time_ms")
    @Builder.Default
    private Double executionTimeMs = 0.0;
}
