package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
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
    @Max(value = 20, message = "top_k must not exceed 20")
    @Builder.Default
    private Integer topK = 4;

    @DecimalMin(value = "0.0", message = "threshold must be between 0.0 and 1.0")
    @DecimalMax(value = "1.0", message = "threshold must be between 0.0 and 1.0")
    @Builder.Default
    private Double threshold = 0.3;

    @JsonIgnore
    @AssertTrue(message = "Either query or question must be provided")
    public boolean isQueryPresent() {
        return (query != null && !query.isBlank()) || (question != null && !question.isBlank());
    }

    public String getEffectiveQuery() {
        if (query != null && !query.isBlank()) {
            return query;
        }
        return question != null ? question : "";
    }
}
