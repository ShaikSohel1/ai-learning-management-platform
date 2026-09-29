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
public class KnowledgeAskResponse {

    private String answer;

    @JsonProperty("rag_used")
    private Boolean ragUsed;

    @JsonProperty("confidence_score")
    private Double confidenceScore;

    @JsonProperty("response_time_ms")
    private Double responseTimeMs;

    @JsonProperty("search_intent")
    private String searchIntent;

    @Builder.Default
    private List<KnowledgeCitationDto> citations = new ArrayList<>();

    @JsonProperty("referenced_documents")
    @Builder.Default
    private List<String> referencedDocuments = new ArrayList<>();
}
