import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import ChatPanel from "../components/common/ChatPanel";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import FadeIn from "../components/common/FadeIn";

const PROMPT_EXAMPLES = [
  "Build a 4-week Spring Boot 4.2 + Security 7 study plan",
  "Summarize my weakest topics from recent quiz scores",
  "Compare Groq failover latency vs Gemini fallback",
  "Generate a 20-minute drill on PostgreSQL indexing",
];

const WEEKLY_ROUTINES = [
  {
    day: "Monday",
    focus: "Diagnostic Planning",
    detail: "Review open skill gaps and lock in 3 high-priority modules for the week.",
    duration: "15m",
  },
  {
    day: "Wednesday",
    focus: "Mid-Week Practice Checkpoint",
    detail: "Run a quick AI Tutor Q&A drill over architecture notes and flagged concepts.",
    duration: "25m",
  },
  {
    day: "Friday",
    focus: "Spaced Repetition & Export",
    detail: "Summarize mastery deltas, archive completed modules, and export `.ics` review blocks.",
    duration: "20m",
  },
];

const INITIAL_MESSAGES = [
  {
    sender: "user",
    text: "Which topics should I review before moving to Distributed Architecture?",
  },
  {
    sender: "ai",
    thoughtLabel: "Thought for 2s",
    traceDetails: "Checked enrollment completion state and prerequisite graph.",
    text: "Before starting **Distributed Architecture**, reinforce **PostgreSQL transaction isolation** and **JWT stateless filter ordering**. Both take ~45 minutes combined.",
    chips: ["Skill Gap Agent · verified", "Prerequisites · 2 items"],
  },
];

export function TutorPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");

  const handleSend = (promptText) => {
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: promptText },
      {
        sender: "ai",
        thoughtLabel: "Simulated preview · 1s",
        traceDetails: "Sign in to connect this chat directly to your live multi-agent backend.",
        text: `Here is how **Tracepath AI Tutor** structures **"${promptText}"**:\n\n1. Break the topic into 2–3 measurable checkpoints.\n2. Pull grounded citations from your uploaded Knowledge Base.\n3. Schedule a follow-up drill in your weekly calendar.`,
        chips: ["Preview Mode · live in Workspace"],
      },
    ]);
    setInput("");
  };

  return (
    <div className="bg-canvas text-ink">
      <PageHeader
        variant="hero"
        eyebrow="AI Tutor"
        title="An always-on reasoning mentor next to your curriculum."
        description="Preview the split-pane AI Tutor workspace, test real engineering prompts, and structure weekly review routines."
        actions={
          <>
            <Button variant="primary" icon={Sparkles} onClick={() => navigate("/ai")}>
              Launch live tutor
            </Button>
            <Button variant="secondary" onClick={() => navigate("/courses")}>
              Browse courses
            </Button>
          </>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeIn>
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          {/* Prompt Library */}
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Prompt Examples
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
                Ask in plain English
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Click any prompt below to preview how Tracepath structures reasoning traces, context chips, and actionable steps.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {PROMPT_EXAMPLES.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 text-left text-sm text-ink transition-colors hover:border-hairline-hover hover:bg-elevated"
                >
                  <span>{prompt}</span>
                  <ArrowRight size={14} className="shrink-0 text-accent" />
                </button>
              ))}
            </div>

            <Card className="bg-elevated/60">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <CheckCircle2 size={15} className="text-emerald" />
                Multi-provider resilience included
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                When signed in, requests route through Groq (`llama-3.3-70b-versatile`) with automatic failover to Google Gemini and OpenRouter.
              </p>
            </Card>
          </div>

          {/* Interactive Preview Chat */}
          <div className="relative isolate min-w-0 rounded-2xl p-3 sm:p-4">
            <DotMatrixBackdrop variant="frame" />
            <ChatPanel
              title="AI Tutor Preview"
              subtitle="8 Specialized Agents"
              messages={messages}
              inputValue={input}
              onInputChange={setInput}
              onSend={handleSend}
              suggestions={["Build a 7-day revision plan", "Flag my weak SQL topics"]}
              contextChips={["AI Tutor · Online", "RAG Knowledge"]}
              placeholder="Try a study prompt..."
              className="relative z-10 min-h-[480px]"
            />
          </div>
        </div>
        </FadeIn>
      </section>

      {/* Weekly Review Routines */}
      <section className="border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <FadeIn>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                  Cadence
                </span>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
                  Weekly review routines
                </h2>
              </div>
              <Badge variant="verified" icon={CalendarCheck}>
                .ics Calendar Export Supported
              </Badge>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {WEEKLY_ROUTINES.map((routine, idx) => (
              <FadeIn key={routine.day} delay={idx * 50} className="flex">
                <Card className="w-full p-5">
                  <div className="mb-3 flex items-center justify-between font-mono text-xs text-ink-muted">
                    <span className="text-accent-label">{routine.day}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock size={12} /> {routine.duration}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-ink">{routine.focus}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {routine.detail}
                  </p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TutorPage;
