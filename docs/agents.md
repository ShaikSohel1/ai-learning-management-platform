# Multi-Agent Workflow Engine

This document details the autonomous **Multi-Agent Workflow Engine** built into the **Tracepath** **Spring Boot 4** backend.

---

## 🤖 Multi-Agent Architecture

```mermaid
graph TD
    UserRequest[Agent Task Request] --> WorkflowEngine[WorkflowEngine Manager]

    subgraph Autonomous Agent System
        WorkflowEngine --> CareerPlanner[Career Planner Agent]
        WorkflowEngine --> SkillGap[Skill Gap Agent]
        WorkflowEngine --> CourseRec[Course Recommendation Agent]
        WorkflowEngine --> Assessment[Assessment Agent]
        WorkflowEngine --> Enrollment[Enrollment Agent]
        WorkflowEngine --> Knowledge[Knowledge Agent]
        WorkflowEngine --> Certificate[Certificate Agent]
        WorkflowEngine --> DashboardInsights[Dashboard Insights Agent]
    end

    subgraph Tool Registry & Action Execution
        CareerPlanner --> ToolReg[ToolRegistry]
        CourseRec --> ToolReg
        Enrollment --> ToolReg
        Knowledge --> ToolReg
        Certificate --> ToolReg
        DashboardInsights --> ToolReg
    end

    subgraph LLM Execution Layer
        WorkflowEngine --> LLMManager[LlmManager Orchestrator]
        LLMManager --> GroqProvider[Groq Multi-Model Chain]
        LLMManager --> GeminiProvider[Gemini Multi-Model Chain]
        LLMManager --> OpenRouterProvider[OpenRouter Gateway]
    end
```

---

## 🛠️ 8 Specialized Autonomous Agents

| Agent | Domain Responsibility | Tools Utilized |
| :--- | :--- | :--- |
| **Career Planner Agent** | Decomposes high-level career aspirations into sequential milestone roadmaps. | `course_search_tool` |
| **Skill Gap Agent** | Calculates delta between current proficiencies and target industry competencies. | None (Analytical Engine) |
| **Course Recommendation Agent** | Selects and ranks highest-fit curriculum matching missing skill vectors. | `course_search_tool` |
| **Assessment Agent** | Generates diagnostic quizzes and verifies conceptual retention. | None (Synthesizer) |
| **Enrollment Agent** | Performs automated course registration and learning progress tracking. | `enroll_course_tool`, `check_progress_tool` |
| **Knowledge Agent** | Queries enterprise SOPs, policies, and training materials with citations. | `rag_knowledge_tool` |
| **Certificate Agent** | Verifies 100% completion eligibility and issues digital verifiable credentials. | `generate_certificate_tool`, `check_progress_tool` |
| **Dashboard Insights Agent** | Analyzes learning velocity, velocity metrics, and drop-off risks. | `dashboard_stats_tool` |
