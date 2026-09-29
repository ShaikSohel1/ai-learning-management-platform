package com.sohel.ailms.ai.rag;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class QueryProcessor {

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProcessedQuery {
        private String originalQuery;
        private String optimizedQuery;
        private String intent;
        private List<String> keywords;
    }

    private static final Set<String> STOPWORDS = Set.of(
            "a", "an", "the", "and", "or", "but", "if", "because", "as", "what", "which",
            "this", "that", "these", "those", "then", "just", "so", "than", "such", "both",
            "through", "about", "for", "is", "of", "while", "during", "to", "from", "in", "out",
            "on", "off", "again", "further", "once", "how", "all", "any", "do", "i"
    );

    public ProcessedQuery process(String query) {
        if (query == null) {
            return ProcessedQuery.builder()
                    .originalQuery("")
                    .optimizedQuery("")
                    .intent("general")
                    .keywords(List.of())
                    .build();
        }

        String lower = query.toLowerCase().trim();
        String intent = "general";

        if (lower.contains("policy") || lower.contains("rule") || lower.contains("leave") || lower.contains("compliance") || lower.contains("conduct")) {
            intent = "policy";
        } else if (lower.contains("how to") || lower.contains("step") || lower.contains("process") || lower.contains("procedure") || lower.contains("workflow")) {
            intent = "procedure";
        } else if (lower.contains("api") || lower.contains("code") || lower.contains("architecture") || lower.contains("java") || lower.contains("database") || lower.contains("docker")) {
            intent = "technical";
        }

        String[] tokens = lower.replaceAll("[^a-zA-Z0-9\\s]", " ").split("\\s+");
        List<String> keywords = new ArrayList<>();
        for (String t : tokens) {
            if (t.length() > 2 && !STOPWORDS.contains(t)) {
                keywords.add(t);
            }
        }

        String optimized = String.join(" ", keywords);
        if (optimized.isBlank()) {
            optimized = query;
        }

        return ProcessedQuery.builder()
                .originalQuery(query)
                .optimizedQuery(optimized)
                .intent(intent)
                .keywords(keywords)
                .build();
    }
}
