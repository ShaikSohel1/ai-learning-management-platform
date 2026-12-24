export const DEMO_EMAIL = "demo@tracepath.app";

export function isDemoUser(user) {
  if (!user) return false;
  return (
    user.email?.toLowerCase() === DEMO_EMAIL ||
    user.designation === "Recruiter Preview"
  );
}

export const DEMO_COURSES = [
  {
    id: -101,
    title: "Spring Boot 4.2 Production APIs",
    description:
      "Design resilient REST services with Spring Boot 4.2, Jakarta EE 11, PostgreSQL, Flyway migrations, and stateless JWT security.",
    category: "Backend",
    duration: "6h 40m",
    difficulty: "Intermediate",
  },
  {
    id: -102,
    title: "RAG Systems & Document Retrieval",
    description:
      "Build grounded AI assistants with semantic chunking, 3072-dim embeddings, cosine similarity search, and citation tracking.",
    category: "AI / RAG",
    duration: "5h 20m",
    difficulty: "Intermediate",
  },
  {
    id: -103,
    title: "React 18 & Tailwind Design Systems",
    description:
      "Architect theme-aware interfaces with semantic tokens, accessible primitives, responsive AppShells, and GPU-composited motion.",
    category: "Frontend",
    duration: "4h 50m",
    difficulty: "Beginner",
  },
  {
    id: -104,
    title: "Cloud Deployments & Docker CI/CD",
    description:
      "Containerize full-stack Java and React applications with multi-stage Dockerfiles, Render services, and Vercel edge rewrites.",
    category: "Cloud",
    duration: "4h 15m",
    difficulty: "Intermediate",
  },
  {
    id: -105,
    title: "Distributed Systems & Resilience",
    description:
      "Master idempotency keys, multi-provider LLM failover, rate limiting, and PostgreSQL query optimization.",
    category: "Systems",
    duration: "7h 15m",
    difficulty: "Advanced",
  },
  {
    id: -106,
    title: "PostgreSQL Indexing & Query Plans",
    description:
      "Analyze EXPLAIN ANALYZE plans, design composite indexes, and manage zero-downtime Flyway schema migrations.",
    category: "Backend",
    duration: "3h 50m",
    difficulty: "Intermediate",
  },
];

export const DEMO_ENROLLMENTS = [
  {
    id: -1,
    course_id: -101,
    status: "COMPLETED",
    progress_percentage: 100,
    certificate_generated: true,
    course: DEMO_COURSES[0],
  },
  {
    id: -2,
    course_id: -103,
    status: "COMPLETED",
    progress_percentage: 100,
    certificate_generated: true,
    course: DEMO_COURSES[2],
  },
  {
    id: -3,
    course_id: -102,
    status: "IN_PROGRESS",
    progress_percentage: 85,
    certificate_generated: false,
    course: DEMO_COURSES[1],
  },
  {
    id: -4,
    course_id: -104,
    status: "IN_PROGRESS",
    progress_percentage: 72,
    certificate_generated: false,
    course: DEMO_COURSES[3],
  },
  {
    id: -5,
    course_id: -105,
    status: "IN_PROGRESS",
    progress_percentage: 65,
    certificate_generated: false,
    course: DEMO_COURSES[4],
  },
  {
    id: -6,
    course_id: -106,
    status: "NOT_STARTED",
    progress_percentage: 46,
    certificate_generated: false,
    course: DEMO_COURSES[5],
  },
];

export const DEMO_COMPLETION_RATE = 67;

export const DEMO_MASTERY_SERIES = {
  "7d": [
    { name: "Mon", progress: 68 },
    { name: "Tue", progress: 71 },
    { name: "Wed", progress: 73 },
    { name: "Thu", progress: 74 },
    { name: "Fri", progress: 76 },
    { name: "Sat", progress: 77 },
    { name: "Sun", progress: 78 },
  ],
  "30d": [
    { name: "Wk 1", progress: 52 },
    { name: "Wk 2", progress: 61 },
    { name: "Wk 3", progress: 70 },
    { name: "Wk 4", progress: 78 },
  ],
  all: [
    { name: "Spring Boot", progress: 100 },
    { name: "React UI", progress: 100 },
    { name: "RAG Systems", progress: 85 },
    { name: "Cloud CI/CD", progress: 72 },
    { name: "Dist. Systems", progress: 65 },
    { name: "PostgreSQL", progress: 46 },
  ],
};

export const DEMO_CERTIFICATES = {
  "-1": {
    certificate_id: "TP-DEMO-2026-0101",
    user_name: "Demo Learner",
    course_title: "Spring Boot 4.2 Production APIs",
    issued_at: "2026-12-18T10:30:00Z",
  },
  "-2": {
    certificate_id: "TP-DEMO-2026-0103",
    user_name: "Demo Learner",
    course_title: "React 18 & Tailwind Design Systems",
    issued_at: "2026-12-14T15:45:00Z",
  },
};
