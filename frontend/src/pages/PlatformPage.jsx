import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
  Zap,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import FadeIn from "../components/common/FadeIn";
import Button from "../components/common/Button";

const TRACKS = {
  backend: {
    label: "Backend Engineering",
    duration: "8 weeks",
    level: "Intermediate → Advanced",
    summary:
      "Master Java 21 LTS, Spring Boot 4.2, Spring Security 7, transactional JPA design, and Flyway migrations.",
    milestones: [
      { title: "REST & Dual Routing Architecture", status: "Core", hours: "6h" },
      { title: "Stateless JWT & RBAC Hardening", status: "Security", hours: "8h" },
      { title: "Hibernate 7 & PostgreSQL Performance", status: "Data", hours: "7h" },
      { title: "Actuator Telemetry & Docker Shipping", status: "Ops", hours: "5h" },
    ],
  },
  ai: {
    label: "AI & RAG Systems",
    duration: "6 weeks",
    level: "Intermediate",
    summary:
      "Build production multi-provider LLM failover pipelines, PDF/DOCX chunking, cosine search, and cited answers.",
    milestones: [
      { title: "Multi-Provider Failover (Groq / Gemini / OR)", status: "Resilience", hours: "6h" },
      { title: "Document Parsing (PDFBox & Apache POI)", status: "Ingestion", hours: "5h" },
      { title: "Chunking, Embeddings & Cosine Ranking", status: "Retrieval", hours: "7h" },
      { title: "Multi-Agent Workflow Orchestration", status: "Agents", hours: "8h" },
    ],
  },
  systems: {
    label: "Distributed Systems",
    duration: "10 weeks",
    level: "Advanced",
    summary:
      "Strengthen fault-tolerance, rate limiting, caching strategies, and observability across high-traffic services.",
    milestones: [
      { title: "Sliding-Window Rate Limiting", status: "Traffic", hours: "4h" },
      { title: "Idempotency & Eventual Consistency", status: "Reliability", hours: "8h" },
      { title: "Observability, Health Checks & Alerts", status: "Telemetry", hours: "6h" },
      { title: "Zero-Downtime Container Deployments", status: "Cloud", hours: "7h" },
    ],
  },
};

const ARCHITECTURE_PILLARS = [
  {
    icon: Zap,
    title: "Multi-Provider AI Failover",
    description:
      "LlmManager switches transparently across Groq, Google Gemini, and OpenRouter whenever rate limits or upstream errors occur.",
  },
  {
    icon: Database,
    title: "Grounded RAG Engine",
    description:
      "Ingests PDF, DOCX, and TXT files into 500-character overlapping windows with normalized cosine similarity and source citations.",
  },
  {
    icon: Cpu,
    title: "8 Autonomous Workflow Agents",
    description:
      "Dedicated agents coordinate career planning, skill-gap analysis, course discovery, assessments, enrollments, and certificates.",
  },
  {
    icon: ShieldCheck,
    title: "Spring Security 7 & JWT",
    description:
      "HMAC-SHA256 stateless auth (`jjwt 0.13`), BCrypt hashing, fail-fast production secret validation, and role-based access control.",
  },
  {
    icon: Layers,
    title: "Spring Boot 4.2 + React 18",
    description:
      "Typed REST controllers backed by PostgreSQL/Supabase and Hibernate 7.4 paired with a Tailwind CSS v4 frontend.",
  },
];

export function PlatformPage() {
  const navigate = useNavigate();
  const [selectedTrack, setSelectedTrack] = useState("backend");
  const activeTrack = TRACKS[selectedTrack];

  return (
    <div className="bg-canvas text-ink">
      <PageHeader
        variant="hero"
        eyebrow="Platform Overview"
        title="One technical platform for structured mastery."
        description="Explore Tracepath's interactive learning tracks, multi-agent backend, and grounded retrieval architecture."
        actions={
          <>
            <Button variant="primary" icon={ArrowRight} onClick={() => navigate("/get-started")}>
              Get started
            </Button>
            <Button variant="secondary" onClick={() => navigate("/docs")}>
              Read architecture docs
            </Button>
          </>
        }
      />

      {/* Interactive Learning-Path Explorer */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeIn>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Learning Path Explorer
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
                Inspect a curriculum track
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Learning tracks"
              className="inline-flex flex-wrap gap-1 rounded-xl border border-hairline bg-elevated p-1"
            >
              {Object.entries(TRACKS).map(([key, track]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selectedTrack === key}
                  onClick={() => setSelectedTrack(key)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    selectedTrack === key
                      ? "bg-surface text-ink"
                      : "bg-transparent text-ink-muted hover:text-ink"
                  }`}
                >
                  {track.label}
                </button>
              ))}
            </div>
          </div>

          <Card className="p-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col justify-between gap-5">
              <div>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge variant="verified" icon={CheckCircle2}>
                    {activeTrack.duration}
                  </Badge>
                  <Badge variant="outline">{activeTrack.level}</Badge>
                </div>
                <h3 className="text-xl font-semibold tracking-tight text-ink">
                  {activeTrack.label}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {activeTrack.summary}
                </p>
              </div>
              <div>
                <Button variant="primary" size="sm" icon={ArrowRight} onClick={() => navigate("/courses")}>
                  View matching courses
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeTrack.milestones.map((m, idx) => (
                <div
                  key={m.title}
                  className="rounded-xl border border-hairline bg-canvas p-4"
                >
                  <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                    <span className="tabular-nums">Module 0{idx + 1}</span>
                    <span className="text-accent-label">{m.status}</span>
                  </div>
                  <div className="text-sm font-medium text-ink">{m.title}</div>
                  <div className="mt-1.5 font-mono text-xs text-ink-muted tabular-nums">
                    Estimated: {m.hours}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
        </FadeIn>
      </section>

      {/* Architecture Highlights */}
      <section className="border-t border-hairline">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <FadeIn>
            <div className="mb-10 max-w-2xl">
              <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-accent-label uppercase">
                Architecture Highlights
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Engineered for reliability, speed, and verifiability.
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {ARCHITECTURE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <FadeIn key={pillar.title} delay={(idx % 3) * 50} className="flex">
                  <div className="w-full rounded-2xl border border-hairline bg-surface p-5">
                    <span className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-elevated text-accent">
                      <Icon size={16} />
                    </span>
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {pillar.description}
                    </p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default PlatformPage;
