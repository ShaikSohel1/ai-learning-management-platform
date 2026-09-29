package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentStatusInfo {

    @JsonProperty("agent_name")
    private String agentName;

    private String role;
    private String description;

    @JsonProperty("available_tools")
    @Builder.Default
    private List<String> availableTools = new ArrayList<>();
}
