package com.sohel.ailms.ai.rag;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class InMemoryCosineVectorStore implements VectorStoreService {

    private static final Logger log = LoggerFactory.getLogger(InMemoryCosineVectorStore.class);

    private static class VectorEntry {
        String chunkId;
        String docId;
        String filename;
        String uploader;
        String uploadDate;
        int chunkIndex;
        String text;
        float[] embedding;
        Map<String, Object> metadata;
    }

    private final List<VectorEntry> entries = new CopyOnWriteArrayList<>();
    private final String collectionName = "enterprise_knowledge";

    @Override
    public int addChunks(
            String docId,
            String filename,
            String uploader,
            String uploadDate,
            List<String> chunks,
            List<float[]> embeddings
    ) {
        if (chunks == null || embeddings == null || chunks.isEmpty()) {
            return 0;
        }

        List<VectorEntry> batch = new ArrayList<>(chunks.size());
        for (int i = 0; i < chunks.size(); i++) {
            VectorEntry entry = new VectorEntry();
            entry.chunkId = docId + "_chunk_" + i;
            entry.docId = docId;
            entry.filename = filename;
            entry.uploader = uploader;
            entry.uploadDate = uploadDate;
            entry.chunkIndex = i;
            entry.text = chunks.get(i);
            entry.embedding = embeddings.get(i);

            Map<String, Object> meta = new HashMap<>();
            meta.put("doc_id", docId);
            meta.put("filename", filename);
            meta.put("uploader", uploader);
            meta.put("upload_date", uploadDate);
            meta.put("chunk_index", i);
            meta.put("char_length", entry.text != null ? entry.text.length() : 0);
            entry.metadata = meta;

            batch.add(entry);
        }

        entries.addAll(batch);
        int added = batch.size();
        log.info("Added {} chunks to InMemoryCosineVectorStore for docId '{}' ({})", added, docId, filename);
        return added;
    }

    @Override
    public List<VectorSearchResult> similaritySearch(float[] queryEmbedding, int topK) {
        if (queryEmbedding == null || entries.isEmpty() || topK <= 0) {
            return List.of();
        }

        List<VectorSearchResult> scored = new ArrayList<>();

        for (VectorEntry entry : entries) {
            double similarity = cosineSimilarity(queryEmbedding, entry.embedding);
            scored.add(VectorSearchResult.builder()
                    .chunkId(entry.chunkId)
                    .docId(entry.docId)
                    .filename(entry.filename)
                    .uploader(entry.uploader)
                    .uploadDate(entry.uploadDate)
                    .chunkIndex(entry.chunkIndex)
                    .text(entry.text)
                    .similarityScore(similarity)
                    .metadata(entry.metadata)
                    .build());
        }

        scored.sort((a, b) -> Double.compare(b.getSimilarityScore(), a.getSimilarityScore()));

        int limit = Math.min(topK, scored.size());
        return new ArrayList<>(scored.subList(0, limit));
    }

    @Override
    public boolean deleteDocument(String docId) {
        boolean removed = entries.removeIf(e -> e.docId.equals(docId) || e.filename.equals(docId));
        if (removed) {
            log.info("Deleted chunks for document '{}' from vector store", docId);
        }
        return removed;
    }

    @Override
    public List<Map<String, Object>> listAllMetadatas() {
        List<Map<String, Object>> metadatas = new ArrayList<>();
        for (VectorEntry e : entries) {
            metadatas.add(e.metadata);
        }
        return metadatas;
    }

    @Override
    public int getTotalChunks() {
        return entries.size();
    }

    @Override
    public String getCollectionName() {
        return collectionName;
    }

    @Override
    public void clear() {
        entries.clear();
    }

    private double cosineSimilarity(float[] a, float[] b) {
        if (a == null || b == null || a.length != b.length) {
            return 0.0;
        }

        double dotProduct = 0.0;
        double normA = 0.0;
        double normB = 0.0;

        for (int i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }

        if (normA <= 0.0 || normB <= 0.0) {
            return 0.0;
        }

        double sim = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
        return Math.max(0.0, Math.min(1.0, sim));
    }
}
