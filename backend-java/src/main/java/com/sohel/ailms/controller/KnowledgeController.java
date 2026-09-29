package com.sohel.ailms.controller;

import com.sohel.ailms.dto.knowledge.*;
import com.sohel.ailms.exception.BadRequestException;
import com.sohel.ailms.exception.ResourceNotFoundException;
import com.sohel.ailms.security.CustomUserDetails;
import com.sohel.ailms.service.RagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping({"/knowledge", "/api/knowledge"})
@Tag(name = "Enterprise Knowledge Base", description = "Document vector ingestion, RAG chat, semantic search, and analytics")
@RequiredArgsConstructor
public class KnowledgeController {

    private final RagService ragService;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "txt", "md", "markdown", "docx");

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Upload enterprise document into vector knowledge base")
    public DocumentMetadataDto uploadDocument(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        String filename = file.getOriginalFilename();
        if (filename == null || filename.isBlank()) {
            throw new BadRequestException("Uploaded file must have a filename.");
        }

        int dot = filename.lastIndexOf('.');
        String ext = dot != -1 ? filename.substring(dot + 1).toLowerCase() : "";

        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException(String.format("Unsupported file extension '.%s'. Supported formats: .pdf, .txt, .md, .docx", ext));
        }

        try {
            byte[] bytes = file.getBytes();
            String uploader = userDetails != null ? userDetails.getName() : "Enterprise User";
            return ragService.ingestDocument(filename, bytes, uploader);
        } catch (Exception ex) {
            throw new BadRequestException("Failed to ingest document: " + ex.getMessage());
        }
    }

    @GetMapping("/documents")
    @Operation(summary = "List uploaded knowledge base documents")
    public List<DocumentMetadataDto> listDocuments() {
        return ragService.getAllDocuments();
    }

    @GetMapping("/search")
    @Operation(summary = "Search knowledge base vector similarity")
    public KnowledgeSearchResponse searchKnowledgeBase(
            @RequestParam("query") String query,
            @RequestParam(value = "top_k", defaultValue = "4") int topK
    ) {
        return ragService.hybridSearch(query, topK, 0.3, null);
    }

    @PostMapping("/semantic-search")
    @Operation(summary = "Advanced hybrid semantic search")
    public KnowledgeSearchResponse semanticSearch(@Valid @RequestBody SemanticSearchRequest payload) {
        return ragService.hybridSearch(
                payload.getQuery(),
                payload.getTopK() != null ? payload.getTopK() : 4,
                payload.getThreshold() != null ? payload.getThreshold() : 0.3,
                payload.getFilenameFilter()
        );
    }

    @PostMapping("/ask")
    @Operation(summary = "Ask Enterprise Knowledge Chat with RAG, citations, and confidence scoring")
    public KnowledgeAskResponse askKnowledgeBase(
            @Valid @RequestBody KnowledgeAskRequest payload,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        String userName = userDetails != null ? userDetails.getName() : "Enterprise Learner";
        String email = userDetails != null ? userDetails.getUsername() : "user@enterprise.com";
        String dept = userDetails != null && userDetails.getDepartment() != null ? userDetails.getDepartment() : "Engineering";

        return ragService.askQuestion(
                payload.getEffectiveQuery(),
                userId,
                userName,
                email,
                dept,
                payload.getTopK() != null ? payload.getTopK() : 4,
                payload.getThreshold() != null ? payload.getThreshold() : 0.3
        );
    }

    @GetMapping("/history")
    @Operation(summary = "Get user search history log")
    public List<SearchHistoryItemDto> getSearchHistory(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        return ragService.getUserSearchHistory(userId);
    }

    @DeleteMapping("/history")
    @Operation(summary = "Clear user search history log")
    public Map<String, Object> clearSearchHistory(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Integer userId = userDetails != null ? userDetails.getId() : 1;
        ragService.clearUserSearchHistory(userId);
        return Map.of(
                "success", true,
                "message", "Search history log cleared successfully."
        );
    }

    @GetMapping("/statistics")
    @Operation(summary = "Get Knowledge Base analytics metrics summary")
    public KnowledgeAnalyticsResponse getStatistics() {
        return ragService.getStatistics();
    }

    @PostMapping("/reindex")
    @Operation(summary = "Re-index vector collection")
    public Map<String, Object> reindexCollection() {
        return ragService.reindexCollection();
    }

    @DeleteMapping("/{document_id}")
    @Operation(summary = "Delete document from vector knowledge base")
    public Map<String, Object> deleteDocument(@PathVariable("document_id") String documentId) {
        boolean deleted = ragService.deleteDocument(documentId);
        if (!deleted) {
            throw new ResourceNotFoundException("Document ID not found in vector store.");
        }
        return Map.of(
                "success", true,
                "message", String.format("Document '%s' successfully deleted from Knowledge Base.", documentId),
                "document_id", documentId
        );
    }
}
