package com.sohel.ailms.ai.rag;

import java.util.List;
import java.util.Map;

public interface VectorStoreService {

    int addChunks(
            String docId,
            String filename,
            String uploader,
            String uploadDate,
            List<String> chunks,
            List<float[]> embeddings
    );

    List<VectorSearchResult> similaritySearch(float[] queryEmbedding, int topK);

    boolean deleteDocument(String docId);

    List<Map<String, Object>> listAllMetadatas();

    int getTotalChunks();

    String getCollectionName();

    void clear();
}
