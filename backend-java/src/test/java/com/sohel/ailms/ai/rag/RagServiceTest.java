package com.sohel.ailms.ai.rag;

import com.sohel.ailms.ai.provider.LlmManager;
import com.sohel.ailms.dto.knowledge.KnowledgeAskResponse;
import com.sohel.ailms.service.RagService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RagServiceTest {

    @Mock
    private DocumentLoader documentLoader;

    @Mock
    private TextChunker textChunker;

    @Mock
    private EmbeddingService embeddingService;

    @Mock
    private VectorStoreService vectorStoreService;

    @Mock
    private QueryProcessor queryProcessor;

    @Mock
    private Reranker reranker;

    @Mock
    private ContextCompressor contextCompressor;

    @Mock
    private LlmManager llmManager;

    @InjectMocks
    private RagService ragService;

    @Test
    @DisplayName("TextChunker should split text into overlapping chunks")
    void textChunker_SplitsIntoChunks() {
        TextChunker chunker = new TextChunker();
        String content = "Spring Boot makes it easy to create stand-alone, production-grade Spring based Applications. " +
                "We take an opinionated view of the Spring platform and third-party libraries so you can get started with minimum fuss. " +
                "Most Spring Boot applications need minimal Spring configuration.";

        List<String> chunks = chunker.chunkText(content);

        assertThat(chunks).isNotEmpty();
        assertThat(chunks.get(0)).contains("Spring Boot");
    }

    @Test
    @DisplayName("InMemoryCosineVectorStore should calculate cosine similarity correctly")
    void vectorStore_CosineSimilarity() {
        InMemoryCosineVectorStore store = new InMemoryCosineVectorStore();

        float[] embedding1 = new float[]{1.0f, 0.0f, 0.0f};
        float[] embedding2 = new float[]{0.99f, 0.05f, 0.0f};

        store.addChunks("doc-1", "doc1.txt", "uploader", "2026-09-28", List.of("Spring Boot Chunks"), List.of(embedding2));

        List<VectorSearchResult> results = store.similaritySearch(embedding1, 5);

        assertThat(results).hasSize(1);
        assertThat(results.get(0).getChunkId()).contains("doc-1");
        assertThat(results.get(0).getSimilarityScore()).isGreaterThan(0.95);
    }

    @Test
    @DisplayName("RagService askQuestion should retrieve context, invoke LLM, and return answer")
    void askQuestion_ReturnsAnswerWithCitations() {
        QueryProcessor.ProcessedQuery processed = QueryProcessor.ProcessedQuery.builder()
                .originalQuery("How do microservices communicate?")
                .optimizedQuery("How do microservices communicate?")
                .keywords(List.of("microservices", "communicate"))
                .intent("TECHNICAL_QUERY")
                .build();

        when(queryProcessor.process(anyString())).thenReturn(processed);
        when(embeddingService.getEmbedding(anyString())).thenReturn(new float[]{0.1f, 0.2f, 0.3f});

        VectorSearchResult searchResult = VectorSearchResult.builder()
                .chunkId("chunk-1")
                .filename("Architecture.pdf")
                .text("Microservices communicate via REST or gRPC asynchronously.")
                .similarityScore(0.92)
                .build();

        when(vectorStoreService.similaritySearch(any(float[].class), anyInt()))
                .thenReturn(List.of(searchResult));

        when(reranker.rerank(any(), any(), anyInt()))
                .thenReturn(List.of(new Reranker.RankedChunk(
                        com.sohel.ailms.dto.knowledge.KnowledgeCitationDto.builder()
                                .documentName("Architecture.pdf")
                                .similarityScore(0.92)
                                .snippet("Microservices communicate via REST or gRPC asynchronously.")
                                .build(),
                        0.92
                )));

        when(contextCompressor.compressCitations(any(), any())).thenReturn("Architecture Context");
        when(llmManager.generateContent(anyString(), anyString(), eq(false)))
                .thenReturn("Microservices communicate via REST or gRPC as documented in Architecture.pdf.");

        KnowledgeAskResponse response = ragService.askQuestion(
                "How do microservices communicate?",
                1,
                "Alex",
                "alex@corp.com",
                "Engineering",
                4,
                0.3
        );

        assertThat(response).isNotNull();
        assertThat(response.getAnswer()).contains("Microservices communicate via REST or gRPC");
        assertThat(response.getRagUsed()).isTrue();
        assertThat(response.getCitations()).isNotEmpty();
        assertThat(response.getCitations().get(0).getDocumentName()).isEqualTo("Architecture.pdf");
    }
}
