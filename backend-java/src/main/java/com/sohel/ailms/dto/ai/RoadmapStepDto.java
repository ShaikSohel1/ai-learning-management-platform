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
public class RoadmapStepDto {

    private Integer week;
    private String topic;
    private String description;

    @JsonProperty("skills_to_acquire")
    @Builder.Default
    private List<String> skillsToAcquire = new ArrayList<>();
}
