package com.sohel.ailms.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningPathRequest {

    @NotBlank(message = "Career goal is required")
    @JsonProperty("career_goal")
    private String careerGoal;

    @NotEmpty(message = "Current skills list must not be empty")
    @JsonProperty("current_skills")
    private List<String> currentSkills;
}
