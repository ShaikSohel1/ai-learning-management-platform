import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import FadeIn from "../components/common/FadeIn";
import useAuth from "../hooks/useAuth";

const CATALOG = [
  {
    id: "spring-boot-4",
    title: "Spring Boot 4.2 Production APIs",
    category: "Backend",
    level: "Intermediate",
    duration: "6h 40m",
    modulesCount: 5,
    summary:
      "Design resilient REST APIs with Spring Boot 4.2, Jakarta EE 11, PostgreSQL persistence, Flyway migrations, and stateless JWT security.",
    modules: [
      "Project layout, modular starters & profiles",
      "PostgreSQL schema design & Spring Data JPA",
      "Stateless JWT authentication & RBAC filters",
      "Validation, RFC 9457 errors & observability",
      "Container builds & zero-downtime deployment",
    ],
  },
  {
    id: "rag-engineering",
    title: "RAG Systems & Document Retrieval",
    category: "AI Engineering",
    level: "Intermediate",
    duration: "5h 20m",
    modulesCount: 4,
    summary:
      "Build grounded AI assistants over internal documentation with chunking strategies, citation tracking, and multi-provider LLM routing.",
    modules: [
      "Ingestion pipelines & semantic chunk boundaries",
      "Metadata filtering & context window budgeting",
      "Grounding prompts, citations & hallucination checks",
      "Evaluating retrieval precision & answer latency",
    ],
  },
  {
    id: "react-tailwind-ui",
    title: "Design Systems with React & Tailwind",
    category: "Frontend",
    level: "Beginner",
    duration: "4h 50m",
    modulesCount: 4,
    summary:
      "Architect theme-aware interfaces using semantic tokens, accessible primitives, responsive grids, and crisp motion choreography.",
    modules: [
      "Semantic color tokens & Light/Dark/System theming",
      "Reusable Card, Button, Badge & PageHeader primitives",
      "Responsive AppShell layouts & fluid zoom handling",
      "Smooth charts, tooltips & reduced-motion transitions",
    ],
  },
  {
    id: "distributed-systems",
    title: "Distributed Systems Fundamentals",
    category: "Systems",
    level: "Advanced",
    duration: "7h 15m",
    modulesCount: 5,
    summary:
      "Master idempotency, backpressure, caching layers, database indexing, and failure isolation for high-throughput engineering teams.",
    modules: [
      "Consistency models, retries & idempotency keys",
      "Query plans, B-tree indexes & connection pooling",
      "Read-through caching & invalidation trade-offs",
      "Rate limiting, circuit breakers & graceful degradation",
      "Incident postmortems & SLO-driven capacity planning",
    ],
  },
  {
    id: "sql-postgres-mastery",
    title: "PostgreSQL Performance & Indexing",
    category: "Backend",
    level: "Intermediate",
    duration: "4h 30m",
    modulesCount: 4,
    summary:
      "Go beyond basic CRUD with EXPLAIN ANALYZE, composite indexes, transactional isolation levels, and safe schema migrations.",
    modules: [
      "Reading EXPLAIN ANALYZE output with confidence",
      "Composite, partial & covering index strategies",
      "MVCC, row locking & deadlock prevention",
      "Zero-downtime migrations with Flyway",
    ],
  },
  {
    id: "ai-tutor-workflows",
    title: "Structured Technical Learning with AI",
    category: "AI Engineering",
    level: "Beginner",
    duration: "3h 15m",
    modulesCount: 3,
    summary:
      "Turn passive reading into active mastery using Socratic prompting, spaced review loops, and artifact-driven checkpoints.",
    modules: [
      "Framing high-signal questions from real specs",
      "Diagnosing gaps with progressive quiz prompts",
      "Building weekly review habits that compound",
    ],
  },
];

const CATEGORIES = ["All", "Backend", "AI Engineering", "Frontend", "Systems"];
const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

const LEVEL_BADGE_VARIANT = {
  Beginner: "emerald",
  Intermediate: "orange",
  Advanced: "blue",
};

export function CoursesPage() {
  const { token } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState("spring-boot-4");

  const ctaTarget = token ? "/workspace/courses" : "/get-started";
  const ctaLabel = token ? "Open workspace catalog" : "Start free";

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((course) => {
      const matchesCategory =
        selectedCategory === "All" || course.category === selectedCategory;
      const matchesLevel =
        selectedLevel === "All" || course.level === selectedLevel;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.summary.toLowerCase().includes(q) ||
        course.modules.some((m) => m.toLowerCase().includes(q));
      return matchesCategory && matchesLevel && matchesQuery;
    });
  }, [selectedCategory, selectedLevel, query]);

  return (
    <div className="min-w-0">
      <PageHeader
        variant="hero"
        eyebrow="Course Catalog"
        title="Structured curricula built for mastery."
        description="Browse role-ready tracks across backend engineering, AI systems, frontend architecture, and distributed infrastructure. Filter by topic or difficulty and inspect every syllabus module."
        actions={
          <>
            <Link to={ctaTarget} className="no-underline">
              <Button variant="primary" size="md">
                {ctaLabel}
                <ArrowRight size={15} />
              </Button>
            </Link>
            <Link to="/tutor" className="no-underline">
              <Button variant="secondary" size="md" icon={Sparkles}>
                Preview AI Tutor
              </Button>
            </Link>
          </>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Filter Bar */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-hairline bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
                    active
                      ? "border-accent/40 bg-accent/10 text-accent-label"
                      : "border-hairline bg-canvas text-ink-secondary hover:border-hairline-hover hover:text-ink"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-56">
              <Search
                size={14}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses or modules..."
                aria-label="Search courses or modules"
                className="h-9 w-full rounded-lg border border-hairline bg-canvas pr-3 pl-8.5 text-xs text-ink placeholder:text-ink-muted focus:border-hairline-hover focus:outline-none focus:ring-1 focus:ring-ink/20"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-hairline bg-canvas p-1">
              {LEVELS.map((level) => {
                const active = selectedLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSelectedLevel(level)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                      active
                        ? "bg-elevated text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary count */}
        <div className="mb-4 flex items-center justify-between text-xs text-ink-muted">
          <span className="font-mono tabular-nums">
            Showing {filteredCourses.length} of {CATALOG.length} courses
          </span>
          {(selectedCategory !== "All" ||
            selectedLevel !== "All" ||
            query.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedLevel("All");
                setQuery("");
              }}
              className="cursor-pointer font-medium text-accent-label hover:opacity-80"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-14 text-center">
            <BookOpen size={24} className="mb-3 text-ink-muted" />
            <h2 className="text-base font-medium text-ink">
              No matching courses
            </h2>
            <p className="mt-1 max-w-md text-sm text-ink-secondary">
              Try clearing your search term or switching the topic and level
              filters.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, idx) => {
              const isExpanded = expandedId === course.id;
              return (
                <FadeIn key={course.id} delay={(idx % 3) * 50} className="flex">
                  <Card
                    hoverEffect
                    className="flex w-full flex-col justify-between p-5"
                  >
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="outline">{course.category}</Badge>
                      <Badge
                        variant={LEVEL_BADGE_VARIANT[course.level] || "outline"}
                      >
                        {course.level}
                      </Badge>
                    </div>

                    <h2 className="text-[1.05rem] font-semibold tracking-tight text-ink">
                      {course.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {course.summary}
                    </p>

                    <div className="mt-4 flex items-center gap-4 border-t border-hairline pt-3 font-mono text-[11.5px] text-ink-muted tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers size={13} />
                        {course.modulesCount} modules
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={13} />
                        {course.duration}
                      </span>
                    </div>

                    {/* Expandable Syllabus */}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : course.id)
                      }
                      aria-expanded={isExpanded}
                      className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-hairline-hover"
                    >
                      <span>{isExpanded ? "Hide syllabus" : "View syllabus"}</span>
                      {isExpanded ? (
                        <ChevronUp size={14} className="text-ink-muted" />
                      ) : (
                        <ChevronDown size={14} className="text-ink-muted" />
                      )}
                    </button>

                    {isExpanded && (
                      <ol className="mt-3 flex flex-col gap-1.5 rounded-lg border border-hairline bg-elevated/50 p-3">
                        {course.modules.map((mod, idx) => (
                          <li
                            key={mod}
                            className="flex items-start gap-2.5 text-xs text-ink-secondary"
                          >
                            <span className="font-mono text-[11px] font-medium text-accent-label tabular-nums">
                              0{idx + 1}
                            </span>
                            <span>{mod}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-hairline pt-3.5">
                    <Link
                      to="/analytics"
                      className="text-xs font-medium text-ink-muted no-underline transition-colors hover:text-ink"
                    >
                      Mastery signals
                    </Link>
                    <Link
                      to={ctaTarget}
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent-label no-underline transition-opacity duration-200 hover:opacity-80"
                    >
                      {token ? "Enroll in workspace" : "Start track"}
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default CoursesPage;
