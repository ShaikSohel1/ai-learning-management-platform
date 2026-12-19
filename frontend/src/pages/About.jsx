import React from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import Button from "../components/common/Button";
import FeatureGrid from "../components/common/FeatureGrid";
import { PixelWord } from "../components/common/PixelText";
import useAuth from "../hooks/useAuth";

export const PLATFORM_CAPABILITIES = [
  {
    title: "AI Tutor & Agents",
    description:
      "Ask technical questions in plain English and receive structured study roadmaps, skill-gap diagnostics, and recommended course enrollments from eight specialized AI agents.",
    to: "/ai",
    linkLabel: "AI Tutor & Agents",
  },
  {
    title: "Learning Dashboards",
    description:
      "Track mastery velocity, weekly study time by subject, and completion rates across every active enrollment. Real-time KPIs reflect PostgreSQL state automatically.",
    to: "/dashboard",
    linkLabel: "Learning Dashboards",
  },
  {
    title: "Curated Course Catalog",
    description:
      "Browse engineering curricula, filter by category and difficulty, manage course modules as instructors or admins, and enroll in one click.",
    to: "/courses",
    linkLabel: "Course Catalog",
  },
  {
    title: "Knowledge Base & RAG",
    description:
      "Upload PDFs, DOCX guides, and technical Markdown specs. Documents are chunked, embedded with 3072-dim vectors, and indexed for cited cosine similarity search.",
    to: "/knowledge",
    linkLabel: "Knowledge Base",
  },
  {
    title: "Progress & Certificates",
    description:
      "Advance active module milestones side-by-side with a distraction-free contextual tutor, and issue printable digital completion certificates.",
    to: "/my-learning",
    linkLabel: "My Learning",
  },
  {
    title: "Exports & Observability",
    description:
      "Export personalized .ics study schedules and .csv progress reports, backed by multi-provider LLM failover and an admin health telemetry console.",
    to: "/admin",
    linkLabel: "Admin & Telemetry",
  },
];

const ABOUT_STATS = [
  { label: "AI Engine", value: "8 Agents" },
  { label: "Vector RAG", value: "3072-dim Cosine" },
  { label: "LLM Failover", value: "Groq · Gemini · OR" },
  { label: "Architecture", value: "Spring Boot 3 + React" },
];

export function About() {
  const { token } = useAuth();
  const navigate = useNavigate();

  return (
    <Layout maxWidth={false}>
      <section className="mx-auto max-w-4xl px-6 pt-20 pb-16 text-center">
        <span className="mb-3 block text-xs font-medium tracking-[0.02em] text-accent-label">
          About Tracepath
        </span>
        <h1 className="text-[clamp(2.3rem,5vw,3.75rem)] leading-[1.08] font-medium tracking-tight text-ink">
          We build <PixelWord text="learning" accentIndices={[1, 2]} /> you can trust.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-[1.06rem]">
          Tracepath turns complex engineering curricula, company manuals, and career goals into structured study plans, cited RAG answers, and measurable mastery—for learners, instructors, and technical teams.
        </p>

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-y-6 text-left sm:grid-cols-4">
          {ABOUT_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`px-4 sm:px-5 ${
                idx > 0 ? "sm:border-l sm:border-hairline" : ""
              } ${idx % 2 === 1 ? "border-l border-hairline sm:border-l" : ""}`}
            >
              <div className="text-xs text-ink-muted">{stat.label}</div>
              <div className="mt-1 text-sm font-medium text-ink tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            variant="primary"
            onClick={() => navigate(token ? "/dashboard" : "/login?mode=register")}
          >
            {token ? "Open Workspace" : "Start free"}
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate(token ? "/courses" : "/login")}
          >
            Explore courses
          </Button>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-8 text-center">
        <p className="text-xs text-ink-muted">
          Built on production open-source infrastructure &amp; enterprise AI providers
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-11 gap-y-4 font-mono text-sm font-semibold tracking-tight text-ink-secondary">
          <span>Spring Boot 3</span>
          <span>PostgreSQL 17</span>
          <span>Groq Llama 3.3</span>
          <span>Google Gemini</span>
          <span>OpenRouter</span>
        </div>
      </div>

      <FeatureGrid
        heading={
          <>
            What <PixelWord text="Tracepath" accentIndices={[2, 5]} /> does.
          </>
        }
        subtitle="One platform for questions, structured roadmaps, vector knowledge, and verified skill progress."
        items={PLATFORM_CAPABILITIES}
      />
    </Layout>
  );
}

export default About;
