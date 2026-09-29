package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeCitationDto {

    @JsonProperty("document_name")
    private String documentName;

    @JsonProperty("chunk_index")
    private Integer chunkIndex;

    @JsonProperty("similarity_score")
    private Double similarityScore;

    private String snippet;
}
