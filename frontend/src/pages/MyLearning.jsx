import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Award,
  PlayCircle,
  ShieldCheck,
  Printer,
  X,
  Sparkles,
  MessageSquare,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import ToastNotification from "../components/common/ToastNotification";
import ChatPanel from "../components/common/ChatPanel";
import { PixelWord } from "../components/common/PixelText";
import { extractApiError } from "../services/api";
import useAuth from "../hooks/useAuth";
import {
  DEMO_CERTIFICATES,
  DEMO_ENROLLMENTS,
  isDemoUser,
} from "../data/demoWorkspaceData";
import enrollmentService from "../services/enrollmentService";
import agentService from "../services/agentService";

function MyLearning() {
  const { user } = useAuth();
  const isDemoSession = isDemoUser(user);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);
  const [toast, setToast] = useState(null);

  const [showTutor, setShowTutor] = useState(true);
  const [tutorInput, setTutorInput] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorMessages, setTutorMessages] = useState([
    {
      sender: "ai",
      thoughtLabel: "Study context active",
      traceDetails: "Linked to your active course enrollments.",
      text: "Need help with a module concept or preparing for a completion check? Ask me anything about your enrolled courses.",
    },
  ]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setSelectedCert(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const loadEnrollments = async () => {
    try {
      setLoading(true);
      const data = await enrollmentService.getMyEnrollments();
      const list = Array.isArray(data) ? data : [];
      setEnrollments(list.length === 0 && isDemoSession ? DEMO_ENROLLMENTS : list);
    } catch (err) {
      if (isDemoSession) {
        setEnrollments(DEMO_ENROLLMENTS);
      } else {
        console.error("Failed to load enrollments:", err);
        setToast({ type: "error", message: extractApiError(err, "Failed to load your enrollments.") });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
  }, [isDemoSession]);

  const handleUpdateProgress = async (id, currentProgress) => {
    const nextProgress = Math.min(100, currentProgress + 25);
    if (id < 0 && isDemoSession) {
      setEnrollments((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                progress_percentage: nextProgress,
                status: nextProgress >= 100 ? "COMPLETED" : "IN_PROGRESS",
                certificate_generated: nextProgress >= 100,
              }
            : item
        )
      );
      setToast({
        type: "success",
        message:
          nextProgress >= 100
            ? "Demo preview: Course completed!"
            : `Demo preview: Progress updated to ${nextProgress}%.`,
      });
      return;
    }

    try {
      if (nextProgress >= 100) {
        await enrollmentService.completeCourse(id);
        setToast({ type: "success", message: "Congratulations! Course completed and certificate generated." });
      } else {
        await enrollmentService.updateProgress(id, nextProgress);
        setToast({ type: "success", message: `Progress updated to ${nextProgress}%.` });
      }
      loadEnrollments();
    } catch (err) {
      setToast({ type: "error", message: extractApiError(err, "Could not update course progress.") });
    }
  };

  const handleViewCertificate = async (enrollmentId) => {
    if (enrollmentId < 0 && isDemoSession) {
      const sample = DEMO_CERTIFICATES[String(enrollmentId)] || {
        certificate_id: `TP-DEMO-2026-${Math.abs(enrollmentId)}`,
        user_name: user?.name || "Demo Learner",
        course_title:
          enrollments.find((e) => e.id === enrollmentId)?.course?.title ||
          "Tracepath Course",
        issued_at: new Date().toISOString(),
      };
      setSelectedCert(sample);
      return;
    }

    try {
      const certData = await enrollmentService.getCertificate(enrollmentId);
      setSelectedCert(certData);
    } catch (err) {
      setToast({ type: "error", message: extractApiError(err, "Could not fetch certificate.") });
    }
  };

  const handleTutorAsk = async (text) => {
    const userMsg = { sender: "user", text };
    setTutorMessages((prev) => [...prev, userMsg]);
    setTutorInput("");
    setTutorLoading(true);
    try {
      const start = performance.now();
      const res = await agentService.sendAgentChat({ message: text });
      const elapsedSec = Math.max(1, Math.round((performance.now() - start) / 1000));
      setTutorMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          thoughtLabel: `Thought for ${elapsedSec}s`,
          traceDetails: `Agent: ${res?.active_agent || "Tutor"}`,
          text: res?.final_summary || "Completed response.",
        },
      ]);
    } catch (err) {
      setTutorMessages((prev) => [
        ...prev,
        { sender: "ai", text: `⚠️ ${extractApiError(err, "AI Tutor is temporarily unavailable.")}` },
      ]);
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        kicker="Active Progress"
        title={
          <>
            My <PixelWord text="Learning" accentIndices={[1, 2]} /> Workspace
          </>
        }
        badge={
          <Badge variant="outline" className="tabular-nums">
            {enrollments.length} Enrolled
          </Badge>
        }
        subtitle="Track active module progress, view milestones, and inspect verified digital certificates."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={MessageSquare}
            onClick={() => setShowTutor((prev) => !prev)}
          >
            {showTutor ? "Hide AI Tutor" : "Open AI Tutor"}
          </Button>
        }
      />

      <div className="print:hidden">
        <ToastNotification
          message={toast?.message}
          type={toast?.type}
          onClose={() => setToast(null)}
        />
      </div>

      {loading ? (
        <LoadingSkeleton height="180px" count={3} />
      ) : (
        <div
          className={`grid grid-cols-1 items-start gap-5 print:hidden ${
            showTutor ? "xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]" : ""
          }`}
        >
          <div className="min-w-0">
            {enrollments.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No Course Enrollments"
                description="You have not enrolled in any learning paths yet. Explore the Course Catalog!"
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {enrollments.map((item) => {
                  const course = item.course || {};
                  const progress = Math.max(0, Math.min(100, item.progress_percentage || 0));
                  const isDone = item.status === "COMPLETED";

                  return (
                    <Card key={item.id} hoverEffect className="flex flex-col justify-between">
                      <div>
                        <div className="mb-2.5 flex items-start justify-between gap-2">
                          <div>
                            <Badge variant={isDone ? "verified" : "glow"}>
                              {isDone ? "Completed" : "In Progress"}
                            </Badge>
                            <h3 className="mt-2.5 text-base font-semibold text-ink">
                              {course.title || "Course"}
                            </h3>
                          </div>

                          <span className="font-mono text-[11px] text-ink-muted">
                            {course.category || "General"}
                          </span>
                        </div>

                        <p className="mb-4 text-sm leading-relaxed text-ink-secondary">
                          {course.description}
                        </p>
                      </div>

                      <div className="mt-auto">
                        <div className="mb-1.5 flex justify-between text-xs text-ink-secondary tabular-nums">
                          <span>Mastery Progress</span>
                          <span className="font-semibold text-ink">{progress}%</span>
                        </div>

                        <div className="mb-3.5 h-1.5 overflow-hidden rounded-full border border-hairline bg-elevated">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isDone ? "bg-emerald" : "bg-accent"
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {!isDone ? (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={PlayCircle}
                            className="w-full"
                            onClick={() => handleUpdateProgress(item.id, progress)}
                          >
                            Advance Progress (+25%)
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={ShieldCheck}
                            className="w-full"
                            onClick={() => handleViewCertificate(item.id)}
                          >
                            View Digital Certificate
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {showTutor && (
            <ChatPanel
              title="Module AI Tutor"
              subtitle="Context-aware"
              messages={tutorMessages}
              inputValue={tutorInput}
              onInputChange={setTutorInput}
              onSend={handleTutorAsk}
              loading={tutorLoading}
              suggestions={["Summarize key takeaways", "Quiz me on my active module"]}
              placeholder="Ask about your active module..."
              className="min-h-[460px] max-h-[640px] lg:sticky lg:top-20"
            />
          )}
        </div>
      )}

      {/* Certificate Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm print:static print:bg-white print:p-0"
          onClick={() => setSelectedCert(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[600px] rounded-2xl border border-hairline bg-surface p-6 print:max-w-none print:border-0 print:bg-white print:p-8 print:text-black"
          >
            <div className="mb-2 flex justify-end print:hidden">
              <button
                type="button"
                aria-label="Close certificate modal"
                onClick={() => setSelectedCert(null)}
                className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-2xl border border-hairline bg-elevated px-6 py-8 text-center print:border-neutral-300 print:bg-white print:text-black">
              <div className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-accent/25 bg-accent/10 text-accent">
                <Award size={24} />
              </div>
              <Badge variant="verified" icon={Sparkles} className="mb-3">
                Verified Enterprise Certificate
              </Badge>
              <h2 id="certificate-modal-title" className="text-2xl font-semibold text-ink print:text-black">
                Digital Certificate of Accomplishment
              </h2>
              <span className="mt-1 block font-mono text-xs text-ink-muted tabular-nums print:text-neutral-600">
                Credential ID: #{selectedCert.certificate_number || "CERT-9981"}
              </span>

              <div className="my-4 rounded-xl border border-hairline bg-surface p-4 text-sm leading-relaxed text-ink-secondary print:border-neutral-300 print:bg-neutral-50 print:text-neutral-800">
                This certifies that <strong className="text-ink print:text-black">{selectedCert.user_name || "Learner"}</strong> has successfully completed:
                <h3 className="my-2 text-lg font-semibold text-accent-label print:text-black">
                  {selectedCert.course_title}
                </h3>
                Issued on {new Date(selectedCert.issued_at || Date.now()).toLocaleDateString()}.
              </div>

              <div className="mt-5 flex justify-center gap-2.5 print:hidden">
                <Button variant="secondary" onClick={() => setSelectedCert(null)}>
                  Close Preview
                </Button>
                <Button icon={Printer} variant="primary" onClick={() => window.print()}>
                  Print / Export PDF
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyLearning;
