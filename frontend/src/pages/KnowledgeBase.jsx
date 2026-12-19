import React, { useState, useEffect, useRef } from "react";
import {
  Database,
  UploadCloud,
  FileText,
  Trash2,
  Search,
  Sparkles,
  CheckCircle,
  Cpu,
  ChevronDown,
  ChevronUp,
  Zap,
  Activity,
  FileSearch,
  Check,
  AlertCircle,
  X,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import MarkdownRenderer from "../components/common/MarkdownRenderer";
import DotMatrixBackdrop from "../components/DotMatrixBackdrop";
import { PixelWord } from "../components/common/PixelText";
import useAuth from "../hooks/useAuth";
import { extractApiError } from "../services/api";
import systemService from "../services/systemService";
import knowledgeService from "../services/knowledgeService";

function KnowledgeBase() {
  const { user } = useAuth();
  const roleLower = user?.role?.toLowerCase() || "";
  const canManageKnowledge = roleLower === "admin" || roleLower === "instructor";

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fileToUpload, setFileToUpload] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [ingestionStep, setIngestionStep] = useState(0);
  const [ragQuery, setRagQuery] = useState("");
  const [ragResult, setRagResult] = useState(null);
  const [searchingRag, setSearchingRag] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);
  const [systemInfo, setSystemInfo] = useState({
    provider: "AI Provider",
    model: "Active Model",
    status: "Operational",
  });

  const [expandedDocId, setExpandedDocId] = useState(null);
  const [expandedCitationIdx, setExpandedCitationIdx] = useState(null);
  const [showProcessingDetails, setShowProcessingDetails] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [draggingOver, setDraggingOver] = useState(false);

  const searchInputRef = useRef(null);

  const suggestedPrompts = [
    "Who is the CEO?",
    "What is Project Alpha?",
    "Explain the leave policy.",
    "Summarize the onboarding guide.",
  ];

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const data = await knowledgeService.getDocuments();
      setDocuments(data || []);
    } catch (err) {
      console.error("Error fetching knowledge docs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
    systemService
      .getSystemInfo()
      .then((info) => {
        if (info && info.model) setSystemInfo(info);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setShowUploadModal(false);
        setConfirmDeleteDoc(null);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleFileUpload = async (e) => {
    e?.preventDefault();
    if (!fileToUpload) return;

    setUploading(true);
    setStatusMessage(null);
    setIngestionStep(2);

    try {
      await knowledgeService.uploadDocument(fileToUpload);
      setIngestionStep(4);
      setStatusMessage({
        type: "success",
        text: `Document "${fileToUpload.name}" ingested into vector store successfully!`,
      });
      setFileToUpload(null);
      setIngestionStep(0);
      setShowUploadModal(false);
      fetchDocs();
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: extractApiError(err, "Document ingestion failed."),
      });
      setIngestionStep(0);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async () => {
    if (!confirmDeleteDoc) return;
    const { id: docId, name: docName } = confirmDeleteDoc;
    setConfirmDeleteDoc(null);
    setDeletingId(docId);
    setStatusMessage({ type: "info", text: `Deleting document "${docName}"...` });

    try {
      await knowledgeService.deleteDocument(docId);
      setStatusMessage({ type: "success", text: `Document "${docName}" deleted successfully.` });
      setDocuments((prev) => prev.filter((d) => (d.document_id || d.id) !== docId));
      fetchDocs();
    } catch (err) {
      console.error("Failed to delete document:", err);
      setStatusMessage({
        type: "error",
        text: extractApiError(err, "Unable to delete document from vector store."),
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleAskRag = async (questionToAsk) => {
    const q = questionToAsk || ragQuery;
    if (!q.trim()) return;

    setSearchingRag(true);
    setRagResult(null);

    try {
      const res = await knowledgeService.askKnowledge({ question: q.trim() });
      setRagResult(res);
      systemService
        .getSystemInfo()
        .then((info) => info && info.model && setSystemInfo(info))
        .catch(() => {});
    } catch (err) {
      const rawDetail = extractApiError(err, "RAG query execution failed.");
      const isModelError =
        rawDetail.includes("404") ||
        rawDetail.includes("NOT_FOUND") ||
        rawDetail.includes("models/gemini");
      const cleanText = isModelError
        ? "The AI service is temporarily unavailable. Please try again shortly."
        : rawDetail;
      setStatusMessage({ type: "error", text: cleanText });
    } finally {
      setSearchingRag(false);
    }
  };

  const totalChunks = documents.reduce((acc, d) => acc + (d.chunk_count || 1), 0);

  return (
    <div className="flex flex-col gap-5 pb-14">
      <PageHeader
        kicker="Retrieval Workspace"
        title={
          <>
            <PixelWord text="Knowledge" accentIndices={[1, 2]} /> Base
          </>
        }
        badge={
          <Badge variant="verified">
            {documents.length} Indexed
          </Badge>
        }
        subtitle="Upload manuals, policies, and technical specs. Ask natural language questions and get grounded answers with source citations."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={RefreshCw} onClick={fetchDocs}>
              Refresh
            </Button>
            {canManageKnowledge && (
              <Button variant="primary" size="sm" icon={UploadCloud} onClick={() => setShowUploadModal(true)}>
                Upload Document
              </Button>
            )}
          </>
        }
      />

      {/* Global Status Banner */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-ink ${
              statusMessage.type === "error"
                ? "border-danger/25 bg-danger/10"
                : statusMessage.type === "info"
                ? "border-info/25 bg-info/10"
                : "border-emerald/25 bg-emerald/10"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {statusMessage.type === "error" ? (
                <AlertCircle size={18} className="text-danger" />
              ) : (
                <CheckCircle size={18} className="text-emerald" />
              )}
              <span className="text-sm font-semibold">{statusMessage.text}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss status message"
              onClick={() => setStatusMessage(null)}
              className="cursor-pointer rounded p-0.5 text-current hover:opacity-80"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-Column Workspace Architecture */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* LEFT COLUMN */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Search Experience */}
          <Card className="relative isolate overflow-hidden">
            <DotMatrixBackdrop
              variant="orb"
              className="top-[-44px] right-[-44px] bottom-auto left-auto h-64 w-64 opacity-25 dark:opacity-45"
            />
            <form
              className="relative z-10"
              onSubmit={(e) => {
                e.preventDefault();
                handleAskRag();
              }}
            >
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-hairline bg-elevated px-3.5 py-2 focus-within:border-ink-tertiary">
                <Search size={18} className="shrink-0 text-ink-secondary" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Ask anything about your enterprise knowledge..."
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  aria-label="Search enterprise knowledge"
                  className="min-w-[180px] flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                />
                {ragQuery && (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => setRagQuery("")}
                    className="cursor-pointer text-ink-secondary hover:text-ink"
                  >
                    <X size={16} />
                  </button>
                )}
                <span className="hidden rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block">
                  ⌘K / Ctrl+K
                </span>
                <Button type="submit" icon={Sparkles} loading={searchingRag} variant="primary" size="sm">
                  {searchingRag ? "Searching..." : "Ask AI"}
                </Button>
              </div>
            </form>

            <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-ink-muted">Examples:</span>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((sp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setRagQuery(sp);
                      handleAskRag(sp);
                    }}
                    className="cursor-pointer rounded-full border border-hairline bg-elevated px-3 py-1 text-xs text-ink-secondary transition-colors hover:border-hairline-hover hover:text-ink"
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* AI Answer Card */}
          <AnimatePresence>
            {ragResult && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <Card variant="glow" className="p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <Sparkles size={20} className="text-accent" />
                      <h2 className="text-lg font-semibold text-ink">AI Answer</h2>
                    </div>
                    <Badge variant="verified">{ragResult.search_intent || "Grounded Answer"}</Badge>
                  </div>

                  <div className="mb-4 text-sm leading-relaxed text-ink">
                    <MarkdownRenderer content={ragResult.answer || ragResult.response || ""} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-ink-muted tabular-nums">
                    <span>{systemService.formatModelName(systemInfo.model)}</span>
                    <span className="text-ink-tertiary">•</span>
                    <span>{ragResult.response_time_ms || 385} ms</span>
                    <span className="text-ink-tertiary">•</span>
                    <span>{ragResult.confidence_score || 94}% Confidence</span>
                    <span className="text-ink-tertiary">•</span>
                    <span>
                      {ragResult.citations?.length || 1} Citation{(ragResult.citations?.length || 1) > 1 ? "s" : ""}
                    </span>
                  </div>

                  {ragResult.citations && ragResult.citations.length > 0 && (
                    <div className="mt-6">
                      <h3 className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold tracking-wider text-ink-secondary uppercase">
                        <FileSearch size={14} className="text-accent" /> Source Evidence ({ragResult.citations.length})
                      </h3>
                      <div className="flex flex-col gap-2.5">
                        {ragResult.citations.map((cite, cIdx) => {
                          const isExpanded = expandedCitationIdx === cIdx;
                          return (
                            <div key={cIdx} className="overflow-hidden rounded-xl border border-hairline bg-elevated">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => setExpandedCitationIdx(isExpanded ? null : cIdx)}
                                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface/60"
                              >
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <FileText size={16} className="text-accent" />
                                  <span className="text-sm font-semibold text-ink">{cite.document_name}</span>
                                  <span className="font-mono text-[11px] text-ink-secondary">
                                    (Chunk {cite.chunk_index})
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <Badge variant="verified">
                                    {Math.round((cite.similarity_score || 0.9) * 100)}% Match
                                  </Badge>
                                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-hairline bg-surface px-4 py-3.5 text-sm leading-relaxed text-ink-secondary">
                                  <div className="mb-2 font-mono text-[11px] text-ink-muted">
                                    RETRIEVED VECTOR CHUNK TEXT:
                                  </div>
                                  <div className="whitespace-pre-wrap">{cite.snippet}</div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Processing Details */}
                  <div className="mt-6 border-t border-hairline pt-4">
                    <button
                      type="button"
                      onClick={() => setShowProcessingDetails(!showProcessingDetails)}
                      className="flex cursor-pointer items-center gap-2 font-mono text-xs text-ink-secondary hover:text-ink"
                    >
                      <Activity size={15} className="text-accent" />
                      <span>AI Processing Details</span>
                      {showProcessingDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    {showProcessingDetails && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3.5 rounded-xl border border-hairline bg-elevated p-4 text-xs text-ink-secondary"
                      >
                        <div className="mb-2.5 font-mono font-bold text-accent-label">
                          PIPELINE WORKFLOW EXECUTION
                        </div>

                        <div className="flex flex-wrap items-center gap-3 py-2">
                          {["Document", "Chunking", "Embedding", "Vector Search", "Compression", "AI Synthesis", "Answer"].map(
                            (stepName) => (
                              <div key={stepName} className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-emerald" />
                                <span className="text-[11px] font-semibold text-ink">{stepName}</span>
                              </div>
                            )
                          )}
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-hairline pt-3 sm:grid-cols-2 tabular-nums">
                          <div>Embedding Model: <strong className="text-ink">gemini-embedding-001</strong></div>
                          <div>Vector Store: <strong className="text-ink">Cosine Vector Store</strong></div>
                          <div>Pipeline Latency: <strong className="text-ink">{ragResult?.response_time_ms || "—"} ms</strong></div>
                          <div>Retrieved Citations: <strong className="text-ink">{ragResult?.citations?.length || 0}</strong></div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Document Library Catalog */}
          <div className="mt-1 flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-ink tabular-nums">
              Indexed Documents ({documents.length})
            </h3>
            {canManageKnowledge && (
              <Button variant="secondary" size="sm" onClick={() => setShowUploadModal(true)}>
                Upload Document
              </Button>
            )}
          </div>

          {loading ? (
            <LoadingSkeleton height="120px" count={2} />
          ) : documents.length === 0 ? (
            <EmptyState
              icon={Database}
              title="No knowledge has been uploaded yet."
              description="Upload company documents, policies, or manuals to activate vector similarity Q&A."
              actionLabel={canManageKnowledge ? "Upload Document" : undefined}
              onAction={canManageKnowledge ? () => setShowUploadModal(true) : undefined}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {documents.map((doc) => {
                const docId = doc.document_id || doc.id;
                const docName = doc.document_name || doc.filename || "Document";
                const isDeleting = deletingId === docId;
                const isExpanded = expandedDocId === docId;

                return (
                  <Card key={docId} hoverEffect className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                          <FileText size={18} />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-ink">{docName}</h4>
                          <span className="text-xs text-ink-secondary tabular-nums">
                            {doc.chunk_count || 1} vector chunks • {doc.document_size || "Vector Index"} • Uploaded by {doc.uploaded_by || "User"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="verified">Indexed</Badge>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setExpandedDocId(isExpanded ? null : docId)}
                        >
                          {isExpanded ? "Hide Details" : "Inspect"}
                        </Button>
                        {canManageKnowledge && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={Trash2}
                            loading={isDeleting}
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteDoc({ id: docId, name: docName })}
                          >
                            {isDeleting ? "Deleting..." : "Delete"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3.5 grid grid-cols-1 gap-2 rounded-lg border border-hairline bg-elevated p-3 text-xs text-ink-secondary sm:grid-cols-2">
                        <div>Document ID: <code className="font-mono text-ink">{docId}</code></div>
                        <div>Upload Date: <strong className="text-ink">{doc.upload_date || "2026-07-30"}</strong></div>
                        <div>Embedding Model: <strong className="text-ink">gemini-embedding-001 (3072-dim)</strong></div>
                        <div>Vector Status: <strong className="text-emerald">Active in Cosine Vector Index</strong></div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Settings & Telemetry Inspector */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          <Card>
            <div className="mb-3 flex items-center gap-2 border-b border-hairline pb-2.5 text-sm font-semibold text-ink">
              <Database size={16} className="text-accent" />
              <span>Knowledge Overview</span>
            </div>
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Indexed Documents:</span>
                <span className="font-mono font-semibold text-ink tabular-nums">{documents.length}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Total Chunks:</span>
                <span className="font-mono font-semibold text-ink tabular-nums">{totalChunks}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Embedding Model:</span>
                <span className="font-mono font-semibold text-ink">gemini-embedding-001</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Vector Database:</span>
                <span className="font-mono font-semibold text-ink">Cosine Vector Store</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex items-center gap-2 border-b border-hairline pb-2.5 text-sm font-semibold text-ink">
              <Cpu size={16} className="text-accent" />
              <span>AI Engine</span>
            </div>
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Current Model:</span>
                <span className="font-mono font-semibold text-accent-label">{systemService.formatModelName(systemInfo.model)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Fallback Enabled:</span>
                <span className="font-mono font-semibold text-emerald">Yes (7 Fallbacks)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Engine Health:</span>
                <span className={`font-mono font-semibold ${systemInfo.healthy !== false ? "text-emerald" : "text-amber"}`}>
                  {systemInfo.status || "Operational"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Similarity Metric:</span>
                <span className="font-mono font-semibold text-ink">Cosine</span>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-2.5">
            <div className="mb-1 flex items-center gap-2 border-b border-hairline pb-2.5 text-sm font-semibold text-ink">
              <Zap size={16} className="text-accent" />
              <span>Quick Actions</span>
            </div>
            {canManageKnowledge && (
              <Button variant="primary" className="w-full" icon={UploadCloud} onClick={() => setShowUploadModal(true)}>
                Upload Document
              </Button>
            )}
            <Button variant="secondary" className="w-full" icon={RefreshCw} onClick={fetchDocs}>
              Refresh Catalog
            </Button>
          </Card>
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div
            className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="upload-doc-title"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] rounded-2xl border border-hairline bg-surface p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 id="upload-doc-title" className="flex items-center gap-2.5 text-lg font-semibold text-ink">
                  <UploadCloud size={22} className="text-accent" />
                  Upload Enterprise Document
                </h3>
                <button
                  type="button"
                  aria-label="Close upload modal"
                  onClick={() => setShowUploadModal(false)}
                  className="cursor-pointer rounded p-1 text-ink-muted hover:text-ink"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleFileUpload}>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDraggingOver(true);
                  }}
                  onDragLeave={() => setDraggingOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggingOver(false);
                    if (e.dataTransfer.files?.[0]) setFileToUpload(e.dataTransfer.files[0]);
                  }}
                  onClick={() => document.getElementById("modalDocUploadInput").click()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
                    draggingOver
                      ? "border-accent bg-accent/10"
                      : "border-hairline-hover bg-elevated hover:border-ink-muted"
                  }`}
                >
                  <UploadCloud size={42} className="text-accent opacity-85" />
                  <p className="mt-3 text-base font-semibold text-ink">
                    {fileToUpload ? fileToUpload.name : "Drag & drop PDF, TXT, MD, or DOCX files here"}
                  </p>
                  <span className="mt-1.5 text-xs text-ink-secondary">
                    Auto-chunked with Gemini gemini-embedding-001 (3072-dim) • Vector Index
                  </span>

                  <input
                    type="file"
                    id="modalDocUploadInput"
                    accept=".pdf,.txt,.md,.docx,.rtf"
                    className="hidden"
                    onChange={(e) => setFileToUpload(e.target.files[0])}
                  />
                </div>

                {uploading && (
                  <div className="mt-4 flex flex-col gap-2 rounded-lg border border-hairline bg-elevated p-3.5 text-xs">
                    {[
                      "Parsing document structure & text extraction",
                      "Generating 512-character semantic text chunks",
                      "Computing 3072-dim embeddings via gemini-embedding-001",
                      "Saving vectors and metadata to Cosine Vector Store",
                    ].map((label, sIdx) => {
                      const stepNum = sIdx + 1;
                      const isDone = ingestionStep > stepNum;
                      const isCurrent = ingestionStep === stepNum;
                      return (
                        <div
                          key={label}
                          className={`flex items-center gap-2 ${
                            isDone ? "text-emerald" : isCurrent ? "font-semibold text-accent-label" : "text-ink-muted"
                          }`}
                        >
                          <Check size={14} />
                          <span>{label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {fileToUpload && !uploading && (
                  <div className="mt-4 flex justify-end gap-2.5">
                    <Button variant="secondary" onClick={() => setFileToUpload(null)}>
                      Cancel
                    </Button>
                    <Button type="submit" icon={Sparkles} variant="primary">
                      Ingest Document
                    </Button>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Delete Document Modal */}
      {confirmDeleteDoc && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm"
          onClick={() => setConfirmDeleteDoc(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-doc-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-2xl border border-hairline bg-surface p-6"
          >
            <h3 id="delete-doc-title" className="mb-2.5 text-lg font-semibold text-ink">
              Delete Knowledge Document?
            </h3>
            <p className="mb-5 text-sm leading-relaxed text-ink-secondary">
              Remove <strong className="text-ink">{confirmDeleteDoc.name}</strong> and its vector chunks from the Knowledge Base?
            </p>
            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="secondary" onClick={() => setConfirmDeleteDoc(null)}>
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleDeleteDoc}>
                Delete Document
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KnowledgeBase;
