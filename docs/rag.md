# Enterprise Retrieval-Augmented Generation (RAG) Engine

This document details the architecture, vector search pipeline, and document ingestion engine powering the **Enterprise Knowledge Base** in **Spring Boot 3**.

---

## 🏗️ RAG Pipeline Architecture

```mermaid
graph TD
    subgraph Document Ingestion Pipeline
        Doc[PDF / DOCX / TXT Document Upload] --> Loader[DocumentLoader - PDFBox / POI]
        Loader --> Chunker[TextChunker - 500 char / 50 overlap]
        Chunker --> Embedder[EmbeddingService - Dense Vector]
        Embedder --> VectorStore[(VectorStoreService - Cosine Similarity Index)]
    end

    subgraph Hybrid Query Retrieval Pipeline
        UserQuery[User Knowledge Query] --> QueryProcessor[QueryProcessor - Intent & Keywords]
        QueryProcessor --> VectorSearch[VectorStoreService Cosine Search]
        VectorSearch --> TopChunks[Top N Vector Chunks]
        TopChunks --> Ranker[Reranker - Hybrid Score Normalizer]
        Ranker --> ContextCompressor[ContextCompressor - Token Budget Optimization]
        ContextCompressor --> LLMManager[LlmManager Orchestrator]
        LLMManager --> SynthesizedAnswer[Synthesized Response with Citations]
    end
```

---

## 🔍 Ingestion & Hybrid Search Details

1. **Chunking Strategy**: Documents are parsed with Apache PDFBox (PDF) and Apache POI (DOCX), then split into 500-character chunks with a 50-character overlap to preserve semantic continuity across paragraph boundaries.
2. **Normalized Vector Indexing**: `InMemoryCosineVectorStore` indexes embeddings with cosine similarity calculation, providing ultra-low-latency similarity search without requiring external SaaS vector databases.
3. **Metadata Tagging**: Each chunk is indexed with `doc_id`, `filename`, `user_id`, `chunk_index`, and `created_at` metadata fields.
4. **Transactional Deletion**: Document deletions execute removal of both the document entity record and all corresponding vector chunks by `doc_id`.
