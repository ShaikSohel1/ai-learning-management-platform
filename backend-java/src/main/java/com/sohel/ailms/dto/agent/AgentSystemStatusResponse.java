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
public class AgentSystemStatusResponse {

    private String status;

    @JsonProperty("total_agents")
    private Integer totalAgents;

    @Builder.Default
    private List<AgentStatusInfo> agents = new ArrayList<>();

    @JsonProperty("registered_tools_count")
    private Integer registeredToolsCount;
}
