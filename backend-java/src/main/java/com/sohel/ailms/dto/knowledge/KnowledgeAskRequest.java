package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeAskRequest {

    private String question;

    private String query;

    @JsonProperty("top_k")
    @Min(value = 1, message = "top_k must be at least 1")
    @Max(value = 10, message = "top_k must not exceed 10")
    @Builder.Default
    private Integer topK = 4;

    @Builder.Default
    private Double threshold = 0.3;

    public String getEffectiveQuery() {
        if (query != null && !query.isBlank()) {
            return query;
        }
        return question != null ? question : "";
    }
}
