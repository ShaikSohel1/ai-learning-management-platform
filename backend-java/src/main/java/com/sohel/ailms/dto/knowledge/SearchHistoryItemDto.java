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
public class SearchHistoryItemDto {

    @JsonProperty("entry_id")
    private String entryId;

    @JsonProperty("user_id")
    private Integer userId;

    private String question;
    private String timestamp;

    @JsonProperty("response_time_ms")
    private Double responseTimeMs;

    @JsonProperty("documents_used")
    @Builder.Default
    private List<String> documentsUsed = new ArrayList<>();

    @JsonProperty("confidence_score")
    private Double confidenceScore;

    @JsonProperty("rag_used")
    private Boolean ragUsed;
}
