package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SemanticSearchRequest {

    @NotBlank(message = "Query is required")
    private String query;

    @JsonProperty("top_k")
    @Builder.Default
    private Integer topK = 4;

    @Builder.Default
    private Double threshold = 0.3;

    @JsonProperty("filename_filter")
    private String filenameFilter;
}
