package com.sohel.ailms.ai.rag;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class TextChunker {

    @Value("${rag.chunk-size:500}")
    private int chunkSize = 500;

    @Value("${rag.chunk-overlap:50}")
    private int chunkOverlap = 50;

    public List<String> chunkText(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }

        String cleaned = text.replaceAll("\\r\\n", "\n").replaceAll("\\s+", " ").trim();
        List<String> chunks = new ArrayList<>();

        int length = cleaned.length();
        int start = 0;

        while (start < length) {
            int end = Math.min(start + chunkSize, length);

            // Avoid breaking in the middle of a word if possible
            if (end < length) {
                int lastSpace = cleaned.lastIndexOf(' ', end);
                if (lastSpace > start + (chunkSize / 2)) {
                    end = lastSpace;
                }
            }

            String chunk = cleaned.substring(start, end).trim();
            if (!chunk.isEmpty()) {
                chunks.add(chunk);
            }

            if (end >= length) {
                break;
            }

            start = Math.max(end - chunkOverlap, start + 1);
        }

        return chunks;
    }
}
