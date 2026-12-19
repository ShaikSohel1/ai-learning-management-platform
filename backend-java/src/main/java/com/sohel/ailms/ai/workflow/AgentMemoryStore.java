package com.sohel.ailms.ai.workflow;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class AgentMemoryStore {

    private static final int MAX_ENTRIES_PER_USER = 50;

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

    private final Map<Integer, Deque<MemoryEntry>> memory = new ConcurrentHashMap<>();

    public void recordDecision(Integer userId, String agentName, String decisionSummary, Map<String, Object> outputData) {
        if (userId == null) return;
        Deque<MemoryEntry> entries = memory.computeIfAbsent(userId, k -> new ArrayDeque<>());
        synchronized (entries) {
            entries.addFirst(new MemoryEntry(agentName, decisionSummary, outputData));
            while (entries.size() > MAX_ENTRIES_PER_USER) {
                entries.removeLast();
            }
        }
    }

    public List<Map<String, Object>> getMemorySummary(Integer userId) {
        if (userId == null) return List.of();
        Deque<MemoryEntry> entries = memory.get(userId);
        if (entries == null) return List.of();

        List<Map<String, Object>> result = new ArrayList<>();
        synchronized (entries) {
            for (MemoryEntry e : entries) {
                result.add(Map.of(
                        "agent_name", e.agentName != null ? e.agentName : "",
                        "decision_summary", e.decisionSummary != null ? e.decisionSummary : "",
                        "output_data", e.outputData != null ? e.outputData : Map.of(),
                        "timestamp", e.timestamp != null ? e.timestamp : ""
                ));
            }
        }
        return result;
    }
}
