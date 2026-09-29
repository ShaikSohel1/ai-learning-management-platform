package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentMetadataDto {

    @JsonProperty("document_id")
    private String documentId;

    @JsonProperty("document_name")
    private String documentName;

    @JsonProperty("upload_date")
    private String uploadDate;

    @JsonProperty("uploaded_by")
    private String uploadedBy;

    @JsonProperty("chunk_count")
    private Integer chunkCount;

    @JsonProperty("embedding_count")
    private Integer embeddingCount;

    @JsonProperty("document_size")
    private String documentSize;
}
