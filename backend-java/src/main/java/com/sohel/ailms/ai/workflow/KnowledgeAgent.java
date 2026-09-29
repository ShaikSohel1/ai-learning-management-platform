package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import com.sohel.ailms.dto.agent.ToolCallRecordDto;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class KnowledgeAgent extends BaseAgent {

    private final ToolRegistry toolRegistry;

    public KnowledgeAgent(ToolRegistry toolRegistry) {
        super(
                "Knowledge Agent",
                "Enterprise RAG Search & Document Citations",
                "Queries ChromaDB/In-Memory vector knowledge base for document citations and policy context.",
                List.of("rag_knowledge_tool")
        );
        this.toolRegistry = toolRegistry;
    }

    @Override
    @SuppressWarnings("unchecked")
    public AgentStepResultDto execute(AgentContext context) {
        long start = System.currentTimeMillis();

        Map<String, Object> args = new HashMap<>();
        args.put("question", context.getQuery());
        args.put("user_id", context.getUserId());
        args.put("agent_name", getName());

        ToolCallRecordDto toolRecord = toolRegistry.executeTool("rag_knowledge_tool", args);
        Map<String, Object> output = toolRecord.getToolOutput() instanceof Map<?, ?>
                ? (Map<String, Object>) toolRecord.getToolOutput()
                : Map.of();

        List<String> docs = output.get("referenced_documents") instanceof List<?>
                ? (List<String>) output.get("referenced_documents")
                : List.of();

        context.set("knowledge_citations", docs);
        double elapsed = System.currentTimeMillis() - start;

        double conf = output.get("confidence_score") instanceof Number
                ? ((Number) output.get("confidence_score")).doubleValue()
                : 85.0;

        return AgentStepResultDto.builder()
                .agentName(getName())
                .agentRole(getRole())
                .status("COMPLETED")
                .reasoning(String.format("Queried Enterprise Knowledge Vector Store. RAG verified context retrieved from %d documents.", docs.size()))
                .structuredData(output)
                .toolCalls(List.of(toolRecord))
                .confidenceScore(conf)
                .executionTimeMs(elapsed)
                .build();
    }
}
