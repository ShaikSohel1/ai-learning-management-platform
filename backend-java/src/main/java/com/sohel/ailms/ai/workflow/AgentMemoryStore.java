package com.sohel.ailms.ai.workflow;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class AgentMemoryStore {

    public static class MemoryEntry {
        public String agentName;
        public String decisionSummary;
        public Map<String, Object> outputData;
        public String timestamp;

        public MemoryEntry(String agentName, String decisionSummary, Map<String, Object> outputData) {
            this.agentName = agentName;
            this.decisionSummary = decisionSummary;
            this.outputData = outputData;
            this.timestamp = Instant.now().toString();
        }
    }

    private final Map<Integer, List<MemoryEntry>> memory = new ConcurrentHashMap<>();

    public void recordDecision(Integer userId, String agentName, String decisionSummary, Map<String, Object> outputData) {
        if (userId == null) return;
        List<MemoryEntry> entries = memory.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>());
        entries.add(0, new MemoryEntry(agentName, decisionSummary, outputData));
        if (entries.size() > 50) {
            entries.remove(entries.size() - 1);
        }
    }

    public List<Map<String, Object>> getMemorySummary(Integer userId) {
        if (userId == null) return List.of();
        List<MemoryEntry> entries = memory.getOrDefault(userId, List.of());
        List<Map<String, Object>> result = new ArrayList<>();
        for (MemoryEntry e : entries) {
            result.add(Map.of(
                    "agent_name", e.agentName,
                    "decision_summary", e.decisionSummary,
                    "output_data", e.outputData != null ? e.outputData : Map.of(),
                    "timestamp", e.timestamp
            ));
        }
        return result;
    }
}
