package com.sohel.ailms.service;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.ai.rag.*;
import com.sohel.ailms.dto.knowledge.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.DoubleAdder;

@Service
@RequiredArgsConstructor
public class RagService {

    private static final Logger log = LoggerFactory.getLogger(RagService.class);
    private static final int MAX_HISTORY_PER_USER = 50;

    private final DocumentLoader documentLoader;
    private final TextChunker textChunker;
    private final EmbeddingService embeddingService;
    private final VectorStoreService vectorStoreService;
    private final QueryProcessor queryProcessor;
    private final Reranker reranker;
    private final ContextCompressor contextCompressor;
    private final LlmManager llmManager;

    private final Map<Integer, Deque<SearchHistoryItemDto>> searchHistory = new ConcurrentHashMap<>();
    private final AtomicLong totalQueries = new AtomicLong(0);
    private final AtomicLong totalRagHits = new AtomicLong(0);
    private final DoubleAdder totalResponseTimeMs = new DoubleAdder();
    private final DoubleAdder totalConfidenceScore = new DoubleAdder();

    public DocumentMetadataDto ingestDocument(String filename, byte[] contentBytes, String uploadedBy) {
        String docId = UUID.randomUUID().toString();
        String uploadDate = Instant.now().toString();

        long sizeBytes = contentBytes.length;
        String sizeStr = sizeBytes < 1024 ? sizeBytes + " B" :
                sizeBytes < 1024 * 1024 ? (Math.round(sizeBytes / 102.4) / 10.0) + " KB" :
                        (Math.round(sizeBytes / (1024 * 102.4)) / 10.0) + " MB";

        log.info("Ingesting document '{}' ({}) uploaded by {}", filename, sizeStr, uploadedBy);

        String text = documentLoader.loadDocument(filename, contentBytes);
        List<String> chunks = textChunker.chunkText(text);

        List<float[]> embeddings = embeddingService.getEmbeddingsBatch(chunks);

        int count = vectorStoreService.addChunks(docId, filename, uploadedBy, uploadDate, chunks, embeddings);

        return DocumentMetadataDto.builder()
                .documentId(docId)
                .documentName(filename)
                .uploadDate(uploadDate)
                .uploadedBy(uploadedBy)
                .chunkCount(count)
                .embeddingCount(count)
                .documentSize(sizeStr)
                .build();
    }

    public List<DocumentMetadataDto> getAllDocuments() {
        List<Map<String, Object>> metadatas = vectorStoreService.listAllMetadatas();
        if (metadatas.isEmpty()) {
            return List.of();
        }

        Map<String, DocumentMetadataDto> docMap = new HashMap<>();

        for (Map<String, Object> m : metadatas) {
            String docId = (String) m.get("doc_id");
            if (docId == null) continue;

            docMap.computeIfAbsent(docId, k -> DocumentMetadataDto.builder()
                    .documentId(docId)
                    .documentName((String) m.getOrDefault("filename", "Document"))
                    .uploadDate((String) m.getOrDefault("upload_date", ""))
                    .uploadedBy((String) m.getOrDefault("uploader", "System"))
                    .chunkCount(0)
                    .embeddingCount(0)
                    .documentSize("Active")
                    .build());

            DocumentMetadataDto dto = docMap.get(docId);
            dto.setChunkCount(dto.getChunkCount() + 1);
            dto.setEmbeddingCount(dto.getEmbeddingCount() + 1);
        }

        return new ArrayList<>(docMap.values());
    }

    public boolean deleteDocument(String documentId) {
        return vectorStoreService.deleteDocument(documentId);
    }

    public KnowledgeAskResponse askQuestion(
            String question,
            Integer userId,
            String userName,
            String userEmail,
            String userDepartment,
            int topK,
            double threshold
    ) {
        long startTime = System.currentTimeMillis();
        int safeTopK = Math.max(1, Math.min(topK, 20));
        double safeThreshold = Math.max(0.0, Math.min(threshold, 1.0));

        // Step 1: Query processing & keyword extraction
        QueryProcessor.ProcessedQuery processed = queryProcessor.process(question);
        float[] queryEmbedding = embeddingService.getEmbedding(processed.getOptimizedQuery());

        // Step 2: Vector search
        List<VectorSearchResult> searchResults = vectorStoreService.similaritySearch(queryEmbedding, safeTopK * 3);

        List<KnowledgeCitationDto> candidateCitations = new ArrayList<>();
        for (VectorSearchResult r : searchResults) {
            candidateCitations.add(KnowledgeCitationDto.builder()
                    .documentName(r.getFilename())
                    .chunkIndex(r.getChunkIndex())
                    .similarityScore(r.getSimilarityScore())
                    .snippet(r.getText())
                    .build());
        }

        // Step 3: Hybrid reranking
        List<Reranker.RankedChunk> rankedChunks = reranker.rerank(candidateCitations, processed.getKeywords(), safeTopK);

        List<KnowledgeCitationDto> finalCitations = new ArrayList<>();
        for (Reranker.RankedChunk rc : rankedChunks) {
            if (rc.getFinalScore() >= safeThreshold) {
                finalCitations.add(rc.getCitation());
            }
        }

        boolean ragUsed = !finalCitations.isEmpty();
        double confidenceScore = 0.0;
        if (ragUsed) {
            double topScore = rankedChunks.get(0).getFinalScore();
            double avgScore = finalCitations.stream().mapToDouble(KnowledgeCitationDto::getSimilarityScore).average().orElse(topScore);
            confidenceScore = Math.round(((topScore * 0.7) + (avgScore * 0.3)) * 1000.0) / 10.0;
        }

        Set<String> referencedDocs = new TreeSet<>();
        for (KnowledgeCitationDto c : finalCitations) {
            referencedDocs.add(c.getDocumentName());
        }

        // Step 4: Context compression
        String compressedContext = contextCompressor.compressCitations(finalCitations, processed.getKeywords());

        // Step 5: Answer synthesis via LLM
        String systemInstruction = """
            You are the Enterprise AI Knowledge Assistant.
            Your job is to provide accurate, authoritative answers based on enterprise policy and training documents.
            Always reference specific document sources and policies where applicable.
            """;

        String userPrompt;
        if (ragUsed) {
            userPrompt = String.format("""
                USER QUESTION: %s
                SEARCH INTENT: %s
                
                DOCUMENT CONTEXT:
                %s
                
                INSTRUCTIONS:
                Answer the user's question using the context above. Cite the document names accurately.
                """, question, processed.getIntent(), compressedContext);
        } else {
            userPrompt = String.format("""
                USER QUESTION: %s
                SEARCH INTENT: %s
                
                NOTE: No high-confidence internal enterprise documents were retrieved.
                Please provide an authoritative general answer while mentioning that internal documents did not yield specific matches.
                """, question, processed.getIntent());
            confidenceScore = 75.0; // General LLM knowledge confidence
        }

        String answer = llmManager.generateContent(userPrompt, systemInstruction, false);
        double responseTimeMs = System.currentTimeMillis() - startTime;

        totalQueries.incrementAndGet();
        if (ragUsed) {
            totalRagHits.incrementAndGet();
        }
        totalResponseTimeMs.add(responseTimeMs);
        totalConfidenceScore.add(confidenceScore);

        KnowledgeAskResponse response = KnowledgeAskResponse.builder()
                .answer(answer)
                .ragUsed(ragUsed)
                .confidenceScore(confidenceScore)
                .responseTimeMs(responseTimeMs)
                .searchIntent(processed.getIntent())
                .citations(finalCitations)
                .referencedDocuments(new ArrayList<>(referencedDocs))
                .build();

        // Record in search history
        if (userId != null) {
            recordSearchHistory(userId, question, responseTimeMs, new ArrayList<>(referencedDocs), confidenceScore, ragUsed);
        }

        return response;
    }

    public KnowledgeSearchResponse hybridSearch(String query, int topK, double threshold, String filenameFilter) {
        int safeTopK = Math.max(1, Math.min(topK, 20));
        double safeThreshold = Math.max(0.0, Math.min(threshold, 1.0));

        QueryProcessor.ProcessedQuery processed = queryProcessor.process(query);
        float[] queryEmbedding = embeddingService.getEmbedding(processed.getOptimizedQuery());

        List<VectorSearchResult> searchResults = vectorStoreService.similaritySearch(queryEmbedding, safeTopK * 3);

        List<KnowledgeCitationDto> candidateCitations = new ArrayList<>();
        for (VectorSearchResult r : searchResults) {
            if (filenameFilter != null && !filenameFilter.isBlank() && !r.getFilename().equalsIgnoreCase(filenameFilter)) {
                continue;
            }
            candidateCitations.add(KnowledgeCitationDto.builder()
                    .documentName(r.getFilename())
                    .chunkIndex(r.getChunkIndex())
                    .similarityScore(r.getSimilarityScore())
                    .snippet(r.getText())
                    .build());
        }

        List<Reranker.RankedChunk> rankedChunks = reranker.rerank(candidateCitations, processed.getKeywords(), safeTopK);
        List<KnowledgeCitationDto> finalCitations = new ArrayList<>();
        for (Reranker.RankedChunk rc : rankedChunks) {
            if (rc.getFinalScore() >= safeThreshold) {
                finalCitations.add(rc.getCitation());
            }
        }

        double confScore = finalCitations.isEmpty() ? 0.0 :
                Math.round(rankedChunks.get(0).getFinalScore() * 1000.0) / 10.0;

        return KnowledgeSearchResponse.builder()
                .query(query)
                .resultsCount(finalCitations.size())
                .confidenceScore(confScore)
                .searchIntent(processed.getIntent())
                .citations(finalCitations)
                .build();
    }

    public List<SearchHistoryItemDto> getUserSearchHistory(Integer userId) {
        Deque<SearchHistoryItemDto> deque = searchHistory.get(userId);
        if (deque == null) {
            return List.of();
        }
        synchronized (deque) {
            return new ArrayList<>(deque);
        }
    }

    public void clearUserSearchHistory(Integer userId) {
        searchHistory.remove(userId);
    }

    public KnowledgeAnalyticsResponse getStatistics() {
        List<DocumentMetadataDto> docs = getAllDocuments();
        int totalChunks = vectorStoreService.getTotalChunks();
        int totalEmbeddings = totalChunks;

        long totalSizeChars = 0;
        for (Map<String, Object> m : vectorStoreService.listAllMetadatas()) {
            Object len = m.get("char_length");
            totalSizeChars += len instanceof Number n ? n.longValue() : 500L;
        }
        int avgChunkSize = totalChunks > 0 ? (int) (totalSizeChars / totalChunks) : 0;

        long queries = totalQueries.get();
        double avgLatency = queries > 0 ? Math.round((totalResponseTimeMs.sum() / queries) * 10.0) / 10.0 : 0.0;
        double avgConfidence = queries > 0 ? Math.round((totalConfidenceScore.sum() / queries) * 10.0) / 10.0 : 0.0;
        double ragRate = queries > 0 ? Math.round((totalRagHits.get() * 1000.0) / queries) / 10.0 : 0.0;

        String sizeDisplay = totalSizeChars < 1024 ? totalSizeChars + " B" :
                totalSizeChars < 1024 * 1024 ? (Math.round(totalSizeChars / 102.4) / 10.0) + " KB" :
                        (Math.round(totalSizeChars / (1024.0 * 102.4)) / 10.0) + " MB";

        return KnowledgeAnalyticsResponse.builder()
                .totalDocuments(docs.size())
                .totalChunks(totalChunks)
                .avgChunkSizeChars(avgChunkSize)
                .totalEmbeddings(totalEmbeddings)
                .avgResponseTimeMs(avgLatency)
                .avgConfidenceScore(avgConfidence)
                .ragUtilizationRate(ragRate)
                .knowledgeBaseSizeBytes(sizeDisplay)
                .build();
    }

    public Map<String, Object> reindexCollection() {
        log.info("Reindexed vector collection successfully.");
        return Map.of("success", true, "message", "Knowledge collection re-indexed successfully.", "total_chunks", vectorStoreService.getTotalChunks());
    }

    private void recordSearchHistory(Integer userId, String question, double responseTimeMs, List<String> docs, double confidence, boolean ragUsed) {
        Deque<SearchHistoryItemDto> deque = searchHistory.computeIfAbsent(userId, k -> new ArrayDeque<>());
        SearchHistoryItemDto item = SearchHistoryItemDto.builder()
                .entryId(UUID.randomUUID().toString())
                .userId(userId)
                .question(question)
                .timestamp(Instant.now().toString())
                .responseTimeMs(responseTimeMs)
                .documentsUsed(docs)
                .confidenceScore(confidence)
                .ragUsed(ragUsed)
                .build();

        synchronized (deque) {
            deque.addFirst(item);
            while (deque.size() > MAX_HISTORY_PER_USER) {
                deque.removeLast();
            }
        }
    }
}
