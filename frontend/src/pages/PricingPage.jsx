import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, ChevronUp } from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import FadeIn from "../components/common/FadeIn";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    monthly: 0,
    annual: 0,
    description: "For individual engineers building structured learning habits.",
    badge: "Free forever",
    badgeVariant: "outline",
    cta: "Start free",
    to: "/get-started",
    variant: "secondary",
    features: [
      "Full course catalog & syllabus explorer",
      "Personal mastery & streak tracking",
      "AI Tutor preview with guided prompts",
      "Light, Dark, and System themes",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 19,
    annual: 15,
    description: "For active learners and fast-moving product teams.",
    badge: "Most popular",
    badgeVariant: "orange",
    cta: "Get started with Pro",
    to: "/get-started",
    variant: "primary",
    highlighted: true,
    features: [
      "Everything in Starter",
      "Unlimited AI Tutor sessions with fallbacks",
      "Grounded Knowledge Base document uploads",
      "Advanced mastery velocity & quiz analytics",
      "Weekly automated review checkpoints",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthly: null,
    annual: null,
    description: "For engineering orgs requiring custom security and RBAC.",
    badge: "Custom",
    badgeVariant: "verified",
    cta: "Read deployment docs",
    to: "/docs",
    variant: "secondary",
    features: [
      "Everything in Pro",
      "Role-based Admin Console & audit controls",
      "Dedicated PostgreSQL & Flyway migrations",
      "Custom LLM provider routing & SLAs",
      "Private onboarding & architecture support",
    ],
  },
];

const FAQS = [
  {
    q: "Can I use Tracepath for free?",
    a: "Yes. The Starter plan includes full access to the course catalog, syllabus explorer, personal dashboard, and theme-aware workspace with no credit card required.",
  },
  {
    q: "Which AI providers power the Tutor?",
    a: "The Spring Boot backend supports Groq as the primary provider with automatic fallback to Gemini and OpenRouter so tutoring sessions remain reliable.",
  },
  {
    q: "Can teams upload their own internal documentation?",
    a: "Yes. The Knowledge Base supports indexing your team's Markdown, PDF, and text guides so the AI Tutor grounds answers in your real architecture.",
  },
  {
    q: "How does annual billing work?",
    a: "Switching to annual billing saves 20% on the Pro plan. You can upgrade, downgrade, or cancel at any time.",
  },
];

export function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-w-0">
      <PageHeader
        variant="hero"
        eyebrow="Pricing"
        title="Simple, transparent plans for every team."
        description="Start free as an individual learner, upgrade when you need grounded Knowledge Base indexing and unlimited AI Tutor sessions, or deploy privately for your organization."
        actions={
          <div className="inline-flex items-center gap-1 rounded-xl border border-hairline bg-surface p-1">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                !annual ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                annual ? "bg-elevated text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              Annual
              <span className="rounded-full bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] text-accent-label">
                -20%
              </span>
            </button>
          </div>
        }
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Plans Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {PLANS.map((plan, idx) => {
            const price = annual ? plan.annual : plan.monthly;
            return (
              <FadeIn key={plan.id} delay={idx * 55} className="flex">
                <Card
                  variant={plan.highlighted ? "hero" : "default"}
                  className="flex w-full flex-col justify-between p-6"
                >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-ink">
                      {plan.name}
                    </h2>
                    <Badge variant={plan.badgeVariant}>{plan.badge}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-ink-secondary">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5 border-b border-hairline pb-6">
                    {price === null ? (
                      <span className="font-mono text-3xl font-semibold tracking-tight text-ink">
                        Custom
                      </span>
                    ) : (
                      <>
                        <span className="font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
                          ${price}
                        </span>
                        <span className="text-xs text-ink-muted">
                          / member / month
                        </span>
                      </>
                    )}
                  </div>

                  <ul className="mt-6 flex flex-col gap-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-ink-secondary"
                      >
                        <Check
                          size={15}
                          className="mt-0.5 shrink-0 text-emerald"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Link to={plan.to} className="block no-underline">
                    <Button
                      variant={plan.variant}
                      size="md"
                      className="w-full"
                    >
                      {plan.cta}
                      <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
                </Card>
              </FadeIn>
            );
          })}
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto mt-14 max-w-3xl">
          <FadeIn>
            <div className="mb-6 text-center">
              <p className="font-mono text-xs font-medium tracking-wider text-accent-label uppercase">
                FAQ
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">
                Frequently asked questions
              </h2>
            </div>
          </FadeIn>

          <div className="flex flex-col gap-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <FadeIn key={item.q} delay={idx * 45}>
                  <Card className="p-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-ink transition-colors duration-200 hover:bg-elevated/40"
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <ChevronUp size={16} className="shrink-0 text-ink-muted" />
                      ) : (
                        <ChevronDown size={16} className="shrink-0 text-ink-muted" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-hairline px-5 py-3.5 text-sm leading-relaxed text-ink-secondary">
                        {item.a}
                      </div>
                    )}
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default PricingPage;
