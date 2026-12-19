import React, { useState, useEffect } from "react";
import {
  Bot,
  MessageSquare,
  Cpu,
  Zap,
  FileSpreadsheet,
  CalendarCheck,
  Terminal,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import MarkdownRenderer from "../components/common/MarkdownRenderer";
import AgentReasoningNode from "../components/common/AgentReasoningNode";
import { PixelWord } from "../components/common/PixelText";
import ChatPanel from "../components/common/ChatPanel";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import { extractApiError } from "../services/api";
import agentService from "../services/agentService";
import enrollmentService from "../services/enrollmentService";
import systemService from "../services/systemService";

const chatSuggestions = [
  "Explain Python async/await principles",
  "Design a PostgreSQL schema for courses & quizzes",
  "Summarize key enterprise leave policies",
  "How to implement JWT authentication in Spring Boot?",
];

function AIAssistant() {
  const [mobilePane, setMobilePane] = useState("agents");
  const [systemInfo, setSystemInfo] = useState({
    provider: "AI Provider",
    model: "Active Model",
    status: "Operational",
  });

  useEffect(() => {
    systemService.getSystemInfo().then(setSystemInfo).catch(() => {});
  }, []);

  const [goalQuery, setGoalQuery] = useState("");
  const [loadingAgent, setLoadingAgent] = useState(false);
  const [agentResponse, setAgentResponse] = useState(null);
  const [agentError, setAgentError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [chatMessages, setChatMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am the Tracepath AI Tutor. Ask technical questions, request a personalized study plan, or query grounded workspace knowledge.",
      thoughtLabel: "Workspace context ready",
      chips: ["Curriculum · indexed", "Skills · synced"],
    },
  ]);
  const [inputChat, setInputChat] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);

  const handleRunAgentWorkflow = async (queryText) => {
    const q = queryText || goalQuery;
    if (!q.trim()) return;

    setLoadingAgent(true);
    setAgentError("");
    setActionSuccess("");
    setAgentResponse(null);

    try {
      const res = await agentService.sendAgentChat({
        message: q.trim(),
        career_goal: q.trim(),
        current_skills: ["Python", "HTML", "Git"],
      });
      setAgentResponse(res);
    } catch (err) {
      console.error("Agent execution error:", err);
      setAgentError(extractApiError(err, "Failed to execute agentic workflow."));
    } finally {
      setLoadingAgent(false);
    }
  };

  const handleSendDirectChat = async (textToSubmit) => {
    const text = textToSubmit || inputChat;
    if (!text.trim()) return;

    const userMsg = {
      sender: "user",
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSubmit) setInputChat("");
    setLoadingChat(true);

    try {
      const res = await agentService.sendAgentChat({ message: text.trim() });

      const traceDetails =
        Array.isArray(res?.steps) && res.steps.length > 0
          ? res.steps
              .map((s, idx) => `${idx + 1}. ${s.agent_name}: ${s.thought || s.output || "Completed"}`)
              .join("\n")
          : undefined;

      const aiMsg = {
        sender: "ai",
        text: res?.final_summary || "Workflow completed without a summary response.",
        thoughtLabel: res?.total_execution_time_ms
          ? `Analyzed in ${(res.total_execution_time_ms / 1000).toFixed(1)}s`
          : "Reasoning complete",
        traceDetails,
        chips: res?.recommended_action?.course_title
          ? [`Recommended · ${res.recommended_action.course_title}`]
          : undefined,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      const errMsg = {
        sender: "ai",
        text: `${extractApiError(err, "Unable to reach the AI Assistant right now. Please try again.")}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setChatMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoadingChat(false);
    }
  };

  const triggerBlobDownload = (blobData, filename) => {
    const url = URL.createObjectURL(blobData);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleExecuteRecommendedAction = async (action) => {
    if (!action || !action.course_id) return;

    try {
      await enrollmentService.enrollInCourse(action.course_id);
      setActionSuccess(
        `Successfully enrolled in "${action.course_title}"! Check your 'My Learning' tab.`
      );
    } catch (err) {
      setAgentError(extractApiError(err, "Could not complete course enrollment."));
    }
  };

  const handleExportCalendar = async () => {
    try {
      setAgentError("");
      const blob = await agentService.exportIcsCalendar(goalQuery.trim() || "Backend Architecture");
      triggerBlobDownload(blob, "study_schedule.ics");
      setActionSuccess("Downloaded iCalendar (.ics) study schedule!");
    } catch (err) {
      setAgentError(extractApiError(err, "Failed to download study schedule."));
    }
  };

  const handleExportProgressReport = async () => {
    try {
      setAgentError("");
      const blob = await agentService.exportProgressCsv();
      triggerBlobDownload(blob, "learning_progress_report.csv");
      setActionSuccess("Downloaded Learning Progress CSV Report!");
    } catch (err) {
      setAgentError(extractApiError(err, "Failed to download progress report."));
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-10">
      <PageHeader
        kicker="Multi-Agent Orchestrator"
        title={
          <>
            Your Enterprise <PixelWord text="AI" accentIndices={[0, 1]} /> Workspace
          </>
        }
        badge={
          <Badge variant="verified">
            {systemService.formatModelName(systemInfo.model)} Active
          </Badge>
        }
        subtitle="Autonomous specialized agents collaborate to analyze skill gaps, generate career roadmaps, execute enrollments, and answer questions."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={CalendarCheck} onClick={handleExportCalendar}>
              Export (.ics)
            </Button>
            <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={handleExportProgressReport}>
              Export (.csv)
            </Button>
          </>
        }
      />

      {/* Mobile Split-Pane Switcher */}
      <div className="flex gap-2 xl:hidden" role="tablist" aria-label="AI Workspace Views">
        <Button
          variant={mobilePane === "agents" ? "primary" : "secondary"}
          size="sm"
          icon={Bot}
          onClick={() => setMobilePane("agents")}
        >
          Agents &amp; Roadmap
        </Button>
        <Button
          variant={mobilePane === "chat" ? "primary" : "secondary"}
          size="sm"
          icon={MessageSquare}
          onClick={() => setMobilePane("chat")}
        >
          AI Tutor Chat
        </Button>
      </div>

      {/* Persistent Split-Pane Workspace */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
        {/* Left Pane: Multi-Agent Workflow & Execution Trace */}
        <div className={`min-w-0 ${mobilePane !== "agents" ? "hidden xl:block" : "block"}`}>
          <Card className="mb-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 flex items-center gap-2 text-base font-semibold text-ink">
                <Cpu size={18} className="text-accent" /> State Career Goal or Execution Prompt
              </h2>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                POST /api/agent/chat
              </span>
            </div>

            {actionSuccess && (
              <div className="mb-3.5 rounded-lg border border-emerald/25 bg-emerald/10 px-3.5 py-2.5 text-sm font-medium text-emerald">
                {actionSuccess}
              </div>
            )}
            {agentError && (
              <div className="mb-3.5 rounded-lg border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger">
                {agentError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunAgentWorkflow();
              }}
            >
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  placeholder="e.g. 'I want to become a Senior Backend Developer' or 'Enroll me in Python'"
                  value={goalQuery}
                  onChange={(e) => setGoalQuery(e.target.value)}
                  aria-label="Career goal or agent execution prompt"
                  required
                  className="min-w-0 flex-1 rounded-lg border border-hairline bg-elevated px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted hover:border-hairline-hover focus:border-ink-tertiary focus:outline-none sm:min-w-[240px]"
                />
                <Button type="submit" icon={Cpu} loading={loadingAgent} variant="primary">
                  Execute Agents
                </Button>
              </div>
            </form>

            <div className="mt-4 border-t border-hairline pt-3.5">
              <span className="mb-2.5 block font-mono text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                Quick Action Triggers
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Zap}
                  onClick={() => {
                    setGoalQuery("I want to become a Senior Backend Developer");
                    handleRunAgentWorkflow("I want to become a Senior Backend Developer");
                  }}
                >
                  Senior Backend Goal
                </Button>

                <Button variant="secondary" size="sm" icon={CalendarCheck} onClick={handleExportCalendar}>
                  Export Study Plan (.ics)
                </Button>

                <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={handleExportProgressReport}>
                  Export Progress CSV
                </Button>
              </div>
            </div>
          </Card>

          {loadingAgent && (
            <Card className="px-6 py-10 text-center">
              <div className="mx-auto flex items-center justify-center gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:0.3s]" />
              </div>
              <p className="mt-3.5 text-sm font-medium text-ink-secondary">
                Orchestrator coordinating specialized AI agents (Manager → Skill Analyzer → Roadmap Planner)...
              </p>
            </Card>
          )}

          {!agentResponse && !loadingAgent && (
            <Card className="p-6">
              <div className="mb-2.5 flex items-center gap-2.5">
                <Terminal size={16} className="text-accent" />
                <span className="text-sm font-semibold text-ink">
                  Multi-Agent Reasoning Pipeline Ready
                </span>
              </div>
              <p className="m-0 text-sm leading-relaxed text-ink-secondary">
                Enter a learning objective above or trigger a preset to inspect the step-by-step agent reasoning trace, grounded curriculum roadmap, and 1-click course enrollment actions.
              </p>
            </Card>
          )}

          {agentResponse && !loadingAgent && (
            <Card className="mb-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="m-0 flex items-center gap-2 text-base font-semibold text-ink">
                  <Bot size={18} className="text-accent" /> Execution Pipeline Network
                </h3>
                <Badge variant="verified" icon={CheckCircle2}>
                  Verified Trace
                </Badge>
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-elevated px-3.5 py-3">
                {agentResponse.steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-ink">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald/30 bg-emerald/12 font-mono text-[11px] font-bold text-emerald">
                      ✓
                    </span>
                    <span className="font-medium">{step.agent_name.replace(" Agent", "")}</span>
                    {idx < agentResponse.steps.length - 1 && (
                      <span className="ml-1 text-ink-tertiary">→</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-muted tabular-nums">
                <span>{systemService.formatModelName(systemInfo.model)}</span>
                <span className="text-ink-tertiary">•</span>
                <span>{agentResponse.total_execution_time_ms} ms</span>
                <span className="text-ink-tertiary">•</span>
                <span>{agentResponse.overall_confidence}% confidence</span>
                <span className="text-ink-tertiary">•</span>
                <span>Multi-Agent Orchestrator</span>
              </div>

              <h3 className="mb-3.5 text-sm font-semibold text-ink">
                Collaborative Reasoning Steps ({agentResponse.steps.length})
              </h3>

              <div className="flex flex-col">
                {agentResponse.steps.map((step, idx) => (
                  <AgentReasoningNode key={idx} step={step} stepIndex={idx} />
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-hairline border-l-[3px] border-l-accent bg-elevated p-5">
                <h3 className="mb-2.5 text-sm font-semibold text-accent-label">
                  Orchestrator Executive Summary
                </h3>
                <MarkdownRenderer content={agentResponse.final_summary} />
              </div>

              {agentResponse.recommended_action && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald/25 bg-emerald/10 px-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-emerald">
                      Recommended Action Ready
                    </div>
                    <div className="mt-0.5 text-sm text-ink-secondary">
                      {agentResponse.recommended_action.course_title}
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    onClick={() => handleExecuteRecommendedAction(agentResponse.recommended_action)}
                  >
                    {agentResponse.recommended_action.label}
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right Pane: Persistent AI Tutor Split Chat */}
        <div className={`min-w-0 ${mobilePane !== "chat" ? "hidden xl:block" : "block"}`}>
          <div className="relative isolate rounded-2xl p-3 xl:sticky xl:top-[68px]">
            <DotMatrixBackdrop variant="frame" />
            <ChatPanel
              title="AI Tutor"
              subtitle={systemService.formatModelName(systemInfo.model)}
              messages={chatMessages}
              inputValue={inputChat}
              onInputChange={setInputChat}
              onSend={handleSendDirectChat}
              loading={loadingChat}
              suggestions={chatSuggestions}
              contextChips={["Skill Gap Engine", "Course Catalog"]}
              placeholder="Ask about system design, courses, or concepts..."
              className="relative z-10 min-h-[620px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
