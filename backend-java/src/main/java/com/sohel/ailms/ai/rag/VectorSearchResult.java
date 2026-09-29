package com.sohel.ailms.ai.rag;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VectorSearchResult {

    private String chunkId;
    private String docId;
    private String filename;
    private String uploader;
    private String uploadDate;
    private int chunkIndex;
    private String text;
    private double similarityScore;
    private Map<String, Object> metadata;
}
