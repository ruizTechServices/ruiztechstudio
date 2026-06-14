"use client";

import { useMemo, useState } from "react";
import type { Part, ScanResult } from "@/lib/types";
import { BAY_ORDER, CATEGORY_META } from "@/lib/ui/categoryMeta";
import PartCard from "./PartCard";
import { Search } from "lucide-react";

const PER_BAY_CAP = 48;

export default function PartsBays({ result, fetchCode, shelve }: {
  result: ScanResult;
  fetchCode: (part: Part) => Promise<string>;
  shelve: (part: Part) => Promise<boolean>;
}) {
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const reusable = useMemo(
    () => result.parts.filter((p) => p.reusable),
    [result.parts]
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return reusable;
    return reusable.filter((p) => p.path.toLowerCase().includes(needle));
  }, [reusable, q]);

  const byBay = useMemo(() => {
    const map = new Map<string, Part[]>();
    for (const cat of BAY_ORDER) map.set(cat, []);
    for (const p of filtered) {
      if (map.has(p.category)) map.get(p.category)!.push(p);
    }
    for (const list of map.values()) list.sort((a, b) => b.score - a.score);
    return map;
  }, [filtered]);

  return (
    <section className="border border-line bg-bay">
      <div className="hazard h-1.5" />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="stencil text-3xl font-bold text-bright">Parts bays</h2>
            <p className="font-mono text-xs text-dim mt-1">
              {reusable.length} reusable parts stripped from {result.totalFiles} files —
              score ≥ 60 makes the shelf
            </p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="search parts…"
              spellCheck={false}
              className="bg-shop border border-line pl-9 pr-4 py-2 font-mono text-xs text-bright placeholder:text-dim/60 focus:outline-none focus:border-amber/70 w-full sm:w-64"
            />
          </div>
        </div>

        <div className="space-y-8">
          {BAY_ORDER.map((cat, i) => {
            const parts = byBay.get(cat) ?? [];
            if (parts.length === 0) return null;
            const meta = CATEGORY_META[cat];
            const isOpen = expanded[cat] ?? false;
            const visible = isOpen ? parts : parts.slice(0, PER_BAY_CAP);
            return (
              <div key={cat}>
                <div className="flex items-baseline gap-3 mb-3 border-b border-line pb-2">
                  <span className="tag text-amber">Bay {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="stencil text-xl font-bold" style={{ color: meta.color }}>
                    {meta.bay}
                  </h3>
                  <span className="font-mono text-[11px] text-dim">
                    {meta.label.toLowerCase()}s · {parts.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visible.map((p) => (
                    <PartCard
                      key={p.path}
                      part={p}
                      repoFullName={result.meta.fullName}
                      branch={result.meta.defaultBranch}
                      fetchCode={fetchCode}
                      shelve={shelve}
                    />
                  ))}
                </div>
                {parts.length > PER_BAY_CAP && (
                  <button
                    onClick={() => setExpanded((e) => ({ ...e, [cat]: !isOpen }))}
                    className="mt-3 tag text-dim hover:text-amber transition-colors"
                  >
                    {isOpen ? "— collapse bay" : `+ ${parts.length - PER_BAY_CAP} more in this bay`}
                  </button>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="font-mono text-sm text-dim py-8 text-center border border-dashed border-line">
              No parts match — empty shelf.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
