package com.sohel.ailms.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIChatRequest {

    @NotBlank(message = "Message is required")
    private String message;

    @JsonProperty("career_goal")
    private String careerGoal;

    @JsonProperty("current_skills")
    private List<String> currentSkills;
}
