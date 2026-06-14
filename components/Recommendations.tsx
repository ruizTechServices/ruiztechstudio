"use client";

import { useMemo, useState } from "react";
import type { ScanResult, WarehousePart } from "@/lib/types";
import { recommend } from "@/lib/analysis/recommend";
import { partToXmlPrompt } from "@/lib/export/promptXml";
import { CATEGORY_META } from "@/lib/ui/categoryMeta";
import { Check, ExternalLink, FileCode2, Sparkles } from "lucide-react";

export default function Recommendations({ result, warehouse }: {
  result: ScanResult;
  warehouse: WarehousePart[];
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const recs = useMemo(() => recommend(result, warehouse), [result, warehouse]);
  if (recs.length === 0) return null;

  const copyPrompt = async (p: WarehousePart) => {
    try {
      await navigator.clipboard.writeText(partToXmlPrompt(p));
      setCopied(p.id);
      setTimeout(() => setCopied(null), 1600);
    } catch { /* clipboard blocked */ }
  };

  return (
    <section className="border border-amber/50 bg-amber/5 p-5 sm:p-6">
      <h2 className="stencil text-2xl font-bold text-amber flex items-center gap-2">
        <Sparkles size={20} /> From your shelf
      </h2>
      <p className="font-mono text-xs text-dim mt-1 mb-4">
        this repo is missing parts you already own — copy the XML prompt, hand it to your AI, bolt it on
      </p>
      <div className="space-y-4">
        {recs.map((r) => (
          <div key={r.category}>
            <p className="tag mb-2" style={{ color: CATEGORY_META[r.category].color }}>
              {CATEGORY_META[r.category].bay} — {r.reason}
            </p>
            <ul className="space-y-1.5">
              {r.parts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border border-line bg-bay2 px-3 py-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-[12px] text-bright truncate">{p.name}</p>
                    <p className="font-mono text-[10px] text-dim truncate">
                      from {p.repo}
                      {typeof p.internalDeps === "number" && ` · ${p.internalDeps} internal deps`}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-amber shrink-0">{p.score}</span>
                  <button onClick={() => copyPrompt(p)} title="Copy XML adaptation prompt"
                    className="text-dim hover:text-amber transition-colors shrink-0">
                    {copied === p.id ? <Check size={14} /> : <FileCode2 size={14} />}
                  </button>
                  <a href={p.blobUrl} target="_blank" rel="noopener noreferrer" title="View source"
                    className="text-dim hover:text-amber transition-colors shrink-0">
                    <ExternalLink size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
