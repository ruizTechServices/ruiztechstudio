"use client";

import { useState } from "react";
import type { Part } from "@/lib/types";
import { CATEGORY_META } from "@/lib/ui/categoryMeta";
import { ClipboardCopy, ExternalLink, Check, Code2, Archive, Loader2 } from "lucide-react";

type BtnState = "idle" | "busy" | "ok" | "err";

export default function PartCard({ part, repoFullName, branch, fetchCode, shelve }: {
  part: Part;
  repoFullName: string;
  branch: string;
  fetchCode: (part: Part) => Promise<string>;
  shelve: (part: Part) => Promise<boolean>;
}) {
  const [copied, setCopied] = useState(false);
  const [codeState, setCodeState] = useState<BtnState>("idle");
  const [shelfState, setShelfState] = useState<BtnState>("idle");
  const meta = CATEGORY_META[part.category];

  const flash = (set: (s: BtnState) => void, s: BtnState) => {
    set(s);
    setTimeout(() => set("idle"), 1800);
  };

  const copyManifest = async () => {
    const manifest = {
      name: part.name, path: part.path, category: part.category,
      reusabilityScore: part.score, repo: repoFullName, branch, source: part.blobUrl,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(manifest, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  };

  const copyCode = async () => {
    setCodeState("busy");
    try {
      const code = await fetchCode(part);
      await navigator.clipboard.writeText(code);
      flash(setCodeState, "ok");
    } catch {
      flash(setCodeState, "err");
    }
  };

  const shelveIt = async () => {
    setShelfState("busy");
    const ok = await shelve(part);
    flash(setShelfState, ok ? "ok" : "err");
  };

  const icon = (state: BtnState, idle: React.ReactNode) =>
    state === "busy" ? <Loader2 size={12} className="animate-spin" />
    : state === "ok" ? <Check size={12} />
    : idle;

  return (
    <article className="border border-line bg-bay2 p-3.5 hover:border-dim transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-mono text-[13px] font-semibold text-bright break-all leading-snug">
          {part.name}
        </h4>
        <span
          className="tag shrink-0 px-1.5 py-0.5 border"
          style={{ color: meta.color, borderColor: `${meta.color}55` }}
        >
          {meta.label}
        </span>
      </div>
      <p className="mt-1.5 font-mono text-[11px] text-dim break-all leading-snug">{part.path}</p>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-line">
          <div className="h-full bg-amber" style={{ width: `${part.score}%` }} />
        </div>
        <span className="font-mono text-[11px] text-amber w-7 text-right">{part.score}</span>
      </div>
      <div className="mt-3 flex items-center gap-3.5 flex-wrap">
        <a href={part.blobUrl} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 text-[11px] font-mono text-dim hover:text-amber transition-colors">
          <ExternalLink size={12} /> source
        </a>
        <button onClick={copyCode}
          className="flex items-center gap-1 text-[11px] font-mono text-dim hover:text-amber transition-colors">
          {icon(codeState, <Code2 size={12} />)}
          {codeState === "ok" ? "copied" : codeState === "err" ? "failed" : "code"}
        </button>
        <button onClick={copyManifest}
          className="flex items-center gap-1 text-[11px] font-mono text-dim hover:text-amber transition-colors">
          {copied ? <Check size={12} /> : <ClipboardCopy size={12} />}
          {copied ? "copied" : "manifest"}
        </button>
        <button onClick={shelveIt}
          className="flex items-center gap-1 text-[11px] font-mono text-amber/80 hover:text-amber transition-colors">
          {icon(shelfState, <Archive size={12} />)}
          {shelfState === "ok" ? "shelved" : shelfState === "err" ? "failed" : "shelve"}
        </button>
      </div>
    </article>
  );
}
