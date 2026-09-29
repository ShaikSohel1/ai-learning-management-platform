package com.sohel.ailms.ai.workflow;

import com.sohel.ailms.dto.agent.AgentStepResultDto;
import lombok.Getter;

import java.util.List;

@Getter
public abstract class BaseAgent {

    protected final String name;
    protected final String role;
    protected final String description;
    protected final List<String> tools;

    public BaseAgent(String name, String role, String description, List<String> tools) {
        this.name = name;
        this.role = role;
        this.description = description;
        this.tools = tools != null ? tools : List.of();
    }

    public abstract AgentStepResultDto execute(AgentContext context);
}
