package com.sohel.ailms.dto.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningPathResponse {

    @JsonProperty("career_goal")
    private String careerGoal;

    @JsonProperty("recommended_courses")
    @Builder.Default
    private List<RecommendedCourseDto> recommendedCourses = new ArrayList<>();

    @JsonProperty("learning_path")
    @Builder.Default
    private List<RoadmapStepDto> learningPath = new ArrayList<>();

    @JsonProperty("estimated_duration")
    private String estimatedDuration;

    private String difficulty;

    private String summary;
}
