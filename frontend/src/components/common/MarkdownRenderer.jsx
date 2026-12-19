import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

export function MarkdownRenderer({ content = "" }) {
  const [copiedCode, setCopiedCode] = useState(null);

  if (!content) return null;

  const handleCopy = (codeText, index) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCode(index);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const parseMarkdown = (text) => {
    const codeBlockRegex = /```([a-zA-Z0-9]*)\n([\s\S]*?)```/g;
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
    const elements = [];
    const inlineRegex = /(\*\*.*?\*\*|`.*?`)/g;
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
    return lines.map((line, lineIdx) => {
      if (!line.trim()) return <div key={lineIdx} className="h-2" />;

      if (line.startsWith("### ")) {
        return (
          <h4 key={lineIdx} className="mt-3.5 mb-1.5 text-[1.02rem] font-semibold text-ink">
            {formatInline(line.replace("### ", ""))}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={lineIdx} className="mt-4 mb-2 text-[1.15rem] font-bold text-ink">
            {formatInline(line.replace("## ", ""))}
          </h3>
        );
      }
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        return (
          <li key={lineIdx} className="ml-4 mb-1 list-disc text-ink">
            {formatInline(line.trim().substring(2))}
          </li>
        );
      }
      if (/^\d+\.\s/.test(line.trim())) {
        const itemText = line.trim().replace(/^\d+\.\s/, "");
        return (
          <li key={lineIdx} className="ml-4 mb-1 list-decimal text-ink">
            {formatInline(itemText)}
          </li>
        );
      }

      return (
        <p key={lineIdx} className="mb-2 leading-relaxed text-ink">
          {formatInline(line)}
        </p>
      );
    });
  };

  const blocks = parseMarkdown(content);

  return (
    <div className="text-[0.94rem] leading-relaxed">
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
