package com.sohel.ailms.ai.rag;

import com.sohel.ailms.dto.knowledge.KnowledgeCitationDto;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ContextCompressor {

    public String compressCitations(List<KnowledgeCitationDto> citations, List<String> keywords) {
        if (citations == null || citations.isEmpty()) {
            return "No document context available.";
        }

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < citations.size(); i++) {
            KnowledgeCitationDto c = citations.get(i);
            sb.append(String.format("--- [SOURCE %d: %s (Chunk %d, Relevance: %.1f%%)] ---\n",
                    i + 1,
                    c.getDocumentName(),
                    c.getChunkIndex() != null ? c.getChunkIndex() : 0,
                    (c.getSimilarityScore() != null ? c.getSimilarityScore() : 0.0) * 100
            ));

            String snippet = c.getSnippet();
            if (snippet.length() > 600) {
                snippet = snippet.substring(0, 600) + "...";
            }
            sb.append(snippet).append("\n\n");
        }

        return sb.toString();
    }
}
