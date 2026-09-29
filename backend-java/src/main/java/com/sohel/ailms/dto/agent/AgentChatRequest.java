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
public class AgentChatRequest {

    @NotBlank(message = "Message is required")
    private String message;

    @JsonProperty("career_goal")
    private String careerGoal;

    @JsonProperty("current_skills")
    @Builder.Default
    private List<String> currentSkills = new ArrayList<>();
}
