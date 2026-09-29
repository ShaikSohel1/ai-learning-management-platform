package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentStepResultDto {

    @JsonProperty("agent_name")
    private String agentName;

    @JsonProperty("agent_role")
    private String agentRole;

    @Builder.Default
    private String status = "COMPLETED";

    private String reasoning;

    @JsonProperty("structured_data")
    @Builder.Default
    private Map<String, Object> structuredData = new HashMap<>();

    @JsonProperty("tool_calls")
    @Builder.Default
    private List<ToolCallRecordDto> toolCalls = new ArrayList<>();

    @JsonProperty("confidence_score")
    private Double confidenceScore;

    @JsonProperty("execution_time_ms")
    @Builder.Default
    private Double executionTimeMs = 0.0;
}
