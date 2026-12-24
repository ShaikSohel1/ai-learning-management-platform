import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

const TABLE_SEPARATOR_RE = /^\s*\|?(?:\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?\s*$/;

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

export function MarkdownRenderer({ content = "" }) {
  const [copiedCode, setCopiedCode] = useState(null);

  if (!content) return null;

  const handleCopy = (codeText, index) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCode(index);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const parseMarkdown = (text) => {
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    let blockCount = 0;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: "text", content: text.substring(lastIndex, match.index) });
      }
      parts.push({
        type: "code",
        language: match[1] || "code",
        code: match[2].trim(),
        id: blockCount++,
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push({ type: "text", content: text.substring(lastIndex) });
    }

    return parts;
  };

  const formatInline = (str) => {
    if (!str) return str;
    const elements = [];
    const inlineRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^)]+\))/g;
    let last = 0;
    let m;

    while ((m = inlineRegex.exec(str)) !== null) {
      if (m.index > last) {
        elements.push(str.substring(last, m.index));
      }
      const matchStr = m[0];
      if (matchStr.startsWith("**") && matchStr.endsWith("**")) {
        elements.push(
          <strong key={m.index} className="font-semibold text-ink">
            {matchStr.slice(2, -2)}
          </strong>
        );
      } else if (matchStr.startsWith("`") && matchStr.endsWith("`")) {
        elements.push(
          <code
            key={m.index}
            className="rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[0.83rem] text-accent-label"
          >
            {matchStr.slice(1, -1)}
          </code>
        );
      } else if (
        (matchStr.startsWith("*") && matchStr.endsWith("*")) ||
        (matchStr.startsWith("_") && matchStr.endsWith("_"))
      ) {
        elements.push(
          <em key={m.index} className="italic text-ink-secondary">
            {matchStr.slice(1, -1)}
          </em>
        );
      } else if (matchStr.startsWith("[")) {
        const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(matchStr);
        if (linkMatch) {
          elements.push(
            <a
              key={m.index}
              href={linkMatch[2]}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-accent-label underline underline-offset-2 hover:opacity-80"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          elements.push(matchStr);
        }
      }
      last = m.index + matchStr.length;
    }

    if (last < str.length) {
      elements.push(str.substring(last));
    }

    return elements.length > 0 ? elements : str;
  };

  const renderFormattedText = (rawText) => {
    const lines = rawText.split("\n");
    const nodes = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        nodes.push(<div key={`sp-${i}`} className="h-2" />);
        i += 1;
        continue;
      }

      // GFM Table: header row + separator row + 0+ body rows
      if (
        trimmed.includes("|") &&
        i + 1 < lines.length &&
        TABLE_SEPARATOR_RE.test(lines[i + 1])
      ) {
        const headers = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
          rows.push(splitTableRow(lines[i]));
          i += 1;
        }
        nodes.push(
          <div
            key={`tbl-${i}`}
            className="my-3 w-full overflow-x-auto rounded-lg border border-hairline bg-surface"
          >
            <table className="w-full min-w-[360px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-elevated/70">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-3 py-2 font-mono text-[11px] font-semibold text-ink"
                    >
                      {formatInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-elevated/40">
                    {headers.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-2 align-top text-ink-secondary"
                      >
                        {formatInline(row[cIdx] || "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Horizontal Rule (---, ***, ___)
      if (/^(\s*[-*_]\s*){3,}$/.test(trimmed)) {
        nodes.push(<hr key={`hr-${i}`} className="my-3.5 border-hairline" />);
        i += 1;
        continue;
      }

      // Headings
      if (trimmed.startsWith("#### ")) {
        nodes.push(
          <h5 key={`h4-${i}`} className="mt-3 mb-1 text-sm font-semibold text-ink">
            {formatInline(trimmed.slice(5))}
          </h5>
        );
        i += 1;
        continue;
      }
      if (trimmed.startsWith("### ")) {
        nodes.push(
          <h4 key={`h3-${i}`} className="mt-3.5 mb-1.5 text-[1.02rem] font-semibold text-ink">
            {formatInline(trimmed.slice(4))}
          </h4>
        );
        i += 1;
        continue;
      }
      if (trimmed.startsWith("## ")) {
        nodes.push(
          <h3 key={`h2-${i}`} className="mt-4 mb-2 text-[1.12rem] font-bold text-ink">
            {formatInline(trimmed.slice(3))}
          </h3>
        );
        i += 1;
        continue;
      }
      if (trimmed.startsWith("# ")) {
        nodes.push(
          <h2 key={`h1-${i}`} className="mt-4 mb-2 text-[1.22rem] font-bold text-ink">
            {formatInline(trimmed.slice(2))}
          </h2>
        );
        i += 1;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith("> ")) {
        nodes.push(
          <blockquote
            key={`bq-${i}`}
            className="my-2 border-l-2 border-accent/50 pl-3 text-xs italic text-ink-secondary"
          >
            {formatInline(trimmed.slice(2))}
          </blockquote>
        );
        i += 1;
        continue;
      }

      // Unordered list block
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const items = [];
        const startIdx = i;
        while (
          i < lines.length &&
          (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
        ) {
          items.push(lines[i].trim().slice(2));
          i += 1;
        }
        nodes.push(
          <ul key={`ul-${startIdx}`} className="my-2 ml-4 list-disc space-y-1 text-ink">
            {items.map((item, idx) => (
              <li key={idx}>{formatInline(item)}</li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list block
      if (/^\d+\.\s/.test(trimmed)) {
        const items = [];
        const startIdx = i;
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s/, ""));
          i += 1;
        }
        nodes.push(
          <ol key={`ol-${startIdx}`} className="my-2 ml-4 list-decimal space-y-1 text-ink">
            {items.map((item, idx) => (
              <li key={idx}>{formatInline(item)}</li>
            ))}
          </ol>
        );
        continue;
      }

      // Paragraph
      nodes.push(
        <p key={`p-${i}`} className="mb-2 leading-relaxed text-ink">
          {formatInline(line)}
        </p>
      );
      i += 1;
    }

    return nodes;
  };

  const blocks = parseMarkdown(content);

  return (
    <div className="min-w-0 text-[0.94rem] leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.type === "text") {
          return <React.Fragment key={idx}>{renderFormattedText(block.content)}</React.Fragment>;
        }

        if (block.type === "code") {
          return (
            <div
              key={idx}
              className="my-3.5 overflow-hidden rounded-lg border border-hairline bg-elevated"
            >
              <div className="flex items-center justify-between border-b border-hairline bg-surface px-3.5 py-2 font-mono text-xs text-ink-secondary">
                <span className="flex items-center gap-1.5">
                  <Terminal size={13} className="text-accent" />
                  {block.language || "code"}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopy(block.code, block.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink/25 ${
                    copiedCode === block.id ? "text-emerald" : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {copiedCode === block.id ? <Check size={13} /> : <Copy size={13} />}
                  {copiedCode === block.id ? "Copied!" : "Copy"}
                </button>
              </div>

              <pre className="m-0 overflow-x-auto bg-elevated px-4 py-3.5 font-mono text-[0.83rem] leading-relaxed text-ink">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}

export default MarkdownRenderer;
