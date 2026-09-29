package com.sohel.ailms.dto.knowledge;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KnowledgeAnalyticsResponse {

    @JsonProperty("total_documents")
    private Integer totalDocuments;

    @JsonProperty("total_chunks")
    private Integer totalChunks;

    @JsonProperty("avg_chunk_size_chars")
    private Integer avgChunkSizeChars;

    @JsonProperty("total_embeddings")
    private Integer totalEmbeddings;

    @JsonProperty("avg_response_time_ms")
    private Double avgResponseTimeMs;

    @JsonProperty("avg_confidence_score")
    private Double avgConfidenceScore;

    @JsonProperty("rag_utilization_rate")
    private Double ragUtilizationRate;

    @JsonProperty("knowledge_base_size_bytes")
    private String knowledgeBaseSizeBytes;
}
