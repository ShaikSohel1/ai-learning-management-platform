# AI Assistant & RAG Knowledge Base

**Tracepath** heavily leverages generative AI to provide dynamic, intelligent learning workflows and cited document retrieval.

---

## 🧠 Multi-Provider AI Architecture

The core generative engine is orchestrated by `LlmManager`, providing high availability through automatic multi-provider and multi-model failover:

- **Primary Provider**: **Groq** (`llama-3.3-70b-versatile`, `deepseek-r1-distill-llama-70b`) for sub-second inference.
- **Fallback Provider**: **Google Gemini** (`gemini-2.0-flash`, `gemini-1.5-pro`) for high-context reasoning.
- **Tertiary Provider**: **OpenRouter** (`meta-llama/llama-3.3-70b-instruct`) for ultimate resilience.
- **Failover Logic**: When rate limits (429) or transient 5xx errors occur, `LlmManager` seamlessly switches to the next configured model or provider without dropping the user's request.

---

## 📚 Retrieval-Augmented Generation (RAG)

Standard LLMs lack context about private corporate documents. We solve this using an enterprise RAG pipeline.

### 1. Document Ingestion
When new training materials (PDFs, DOCX, TXT) are uploaded via `/api/knowledge/upload`:
1. `DocumentLoader` uses **Apache PDFBox** (for PDFs) and **Apache POI** (for DOCX) to extract raw text content.
2. `TextChunker` divides the text into 500-character chunks with a 50-character overlap to preserve semantic continuity across paragraph boundaries.
3. `EmbeddingService` converts chunks into dense vector representations.

### 2. In-Memory Vector Store (`VectorStoreService`)
The vector store is managed via `InMemoryCosineVectorStore`:
- Computes normalized cosine similarity scores across indexed document chunks.
- Enables lightning-fast vector search without requiring expensive external SaaS vector databases.
- Supports document chunk indexing, top-K nearest-neighbor retrieval, and metadata tagging (`doc_id`, `filename`, `user_id`, `chunk_index`).

### 3. Query Processing & Reranking
When a user queries the AI Knowledge Base:
1. `QueryProcessor` extracts key intent and terms from the user query.
2. `VectorStoreService` retrieves top candidate chunks based on cosine similarity.
3. `Reranker` calculates hybrid relevance scores combining vector similarity with lexical matching.
4. `ContextCompressor` prunes redundant context to fit within optimal token budgets.
5. `LlmManager` synthesizes a grounded answer with document citations and confidence scores.

---

## 🤖 Multi-Agent Workflow Engine

Located in `com.sohel.ailms.ai.workflow`, the platform utilizes an autonomous Multi-Agent architecture:

- **Agent Manager**: Orchestrates 8 specialized agents (Career Planner, Skill Gap, Course Recommendation, Assessment, Enrollment, Knowledge, Certificate, and Dashboard Insights).
- **Tool Registry**: Safely exposes backend actions (`course_search_tool`, `enroll_course_tool`, `check_progress_tool`, `rag_knowledge_tool`, `generate_certificate_tool`).
- **Workflow Engine**: Executes multi-turn reasoning loops with persistent `AgentMemoryStore` to accomplish complex career and learning workflows.
