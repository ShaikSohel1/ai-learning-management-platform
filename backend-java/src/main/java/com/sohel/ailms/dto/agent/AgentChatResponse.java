package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentChatResponse {

    @JsonProperty("user_query")
    private String userQuery;

    @JsonProperty("workflow_intent")
    private String workflowIntent;

    @JsonProperty("active_agent")
    private String activeAgent;

    @JsonProperty("overall_confidence")
    private Double overallConfidence;

    @JsonProperty("total_execution_time_ms")
    private Double totalExecutionTimeMs;

    @JsonProperty("final_summary")
    private String finalSummary;

    @Builder.Default
    private List<AgentStepResultDto> steps = new ArrayList<>();

    @JsonProperty("recommended_action")
    private Map<String, Object> recommendedAction;
}
