package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeSearchResponse {

    private String query;

    @JsonProperty("results_count")
    private Integer resultsCount;

    @JsonProperty("confidence_score")
    private Double confidenceScore;

    @JsonProperty("search_intent")
    private String searchIntent;

    @Builder.Default
    private List<KnowledgeCitationDto> citations = new ArrayList<>();
}
