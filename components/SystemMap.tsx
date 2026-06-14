"use client";

import { useMemo } from "react";
import type { Part, ScanResult } from "@/lib/types";
import { CATEGORY_META } from "@/lib/ui/categoryMeta";

const PER_DIR_CAP = 150;

export default function SystemMap({ result }: { result: ScanResult }) {
  const byTopDir = useMemo(() => {
    const map = new Map<string, Part[]>();
    for (const p of result.parts) {
      const top = p.path.includes("/") ? p.path.split("/")[0] : "· root";
      if (!map.has(top)) map.set(top, []);
      map.get(top)!.push(p);
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [result.parts]);

  return (
    <section className="border border-line bg-bay p-5 sm:p-6">
      <h2 className="stencil text-3xl font-bold text-bright">System map</h2>
      <p className="font-mono text-xs text-dim mt-1 mb-5">
        every file, classified — expand a section to walk the frame
      </p>
      <div className="space-y-1.5">
        {byTopDir.map(([dir, parts]) => (
          <details key={dir} className="border border-line bg-bay2">
            <summary className="flex items-center justify-between px-4 py-2.5 hover:bg-line/30 transition-colors">
              <span className="font-mono text-sm text-bright">{dir}/</span>
              <span className="font-mono text-[11px] text-dim">{parts.length} files</span>
            </summary>
            <ul className="px-4 pb-3 pt-1 space-y-1 max-h-80 overflow-y-auto">
              {parts.slice(0, PER_DIR_CAP).map((p) => (
                <li key={p.path} className="flex items-center gap-2.5 font-mono text-[12px]">
                  <span
                    className="w-2 h-2 shrink-0"
                    style={{ background: CATEGORY_META[p.category].color }}
                    title={CATEGORY_META[p.category].label}
                  />
                  <a
                    href={p.blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-steel hover:text-amber transition-colors break-all"
                  >
                    {p.path}
                  </a>
                </li>
              ))}
              {parts.length > PER_DIR_CAP && (
                <li className="tag text-dim pt-1">+ {parts.length - PER_DIR_CAP} more</li>
              )}
            </ul>
          </details>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4">
        {Object.entries(CATEGORY_META).map(([cat, m]) => {
          const n = result.counts[cat as keyof typeof result.counts];
          if (!n) return null;
          return (
            <span key={cat} className="flex items-center gap-1.5 font-mono text-[11px] text-dim">
              <span className="w-2 h-2" style={{ background: m.color }} />
              {m.label} {n}
            </span>
          );
        })}
      </div>
    </section>
  );
}
