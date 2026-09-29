package com.sohel.ailms.dto.agent;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentWorkflowRequest {

    @NotBlank(message = "Pipeline type is required")
    @JsonProperty("pipeline_type")
    private String pipelineType;

    @NotBlank(message = "Career goal is required")
    @JsonProperty("career_goal")
    private String careerGoal;

    @JsonProperty("current_skills")
    @Builder.Default
    private List<String> currentSkills = new ArrayList<>();
}
