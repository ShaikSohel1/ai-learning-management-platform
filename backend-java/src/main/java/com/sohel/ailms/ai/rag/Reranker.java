package com.sohel.ailms.ai.rag;

import com.sohel.ailms.dto.knowledge.KnowledgeCitationDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class Reranker {

    public static class RankedChunk {
        private final KnowledgeCitationDto citation;
        private final double finalScore;

        public RankedChunk(KnowledgeCitationDto citation, double finalScore) {
            this.citation = citation;
            this.finalScore = finalScore;
        }

        public KnowledgeCitationDto getCitation() {
            return citation;
        }

        public double getFinalScore() {
            return finalScore;
        }
    }

    public List<RankedChunk> rerank(
            List<KnowledgeCitationDto> candidates,
            List<String> keywords,
            int topK
    ) {
        if (candidates == null || candidates.isEmpty()) {
            return List.of();
        }

        List<RankedChunk> ranked = new ArrayList<>();

        for (KnowledgeCitationDto c : candidates) {
            double vectorSim = c.getSimilarityScore() != null ? c.getSimilarityScore() : 0.0;
            double keywordMatch = calculateKeywordScore(c.getSnippet(), keywords);

            double finalScore = (vectorSim * 0.7) + (keywordMatch * 0.3);

            // Update citation score with final calibrated score
            c.setSimilarityScore(Math.round(finalScore * 1000.0) / 1000.0);
            ranked.add(new RankedChunk(c, finalScore));
        }

        ranked.sort((a, b) -> Double.compare(b.getFinalScore(), a.getFinalScore()));

        int limit = Math.min(topK, ranked.size());
        return new ArrayList<>(ranked.subList(0, limit));
    }

    private double calculateKeywordScore(String text, List<String> keywords) {
        if (text == null || keywords == null || keywords.isEmpty()) {
            return 0.0;
        }

        String lower = text.toLowerCase();
        int matched = 0;
        for (String kw : keywords) {
            if (lower.contains(kw.toLowerCase())) {
                matched++;
            }
        }

        return (double) matched / keywords.size();
    }
}
