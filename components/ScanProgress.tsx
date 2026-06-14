"use client";

import type { ScanStep } from "@/lib/types";
import { Check } from "lucide-react";

const STEPS: { key: ScanStep; label: string }[] = [
  { key: "meta", label: "Rolling onto the lift — repo metadata" },
  { key: "tree", label: "Lifting the hood — pulling full file tree" },
  { key: "pkg", label: "Reading the VIN — package.json" },
  { key: "classify", label: "Robot arms engaged — classifying every part" },
  { key: "organize", label: "Sorting parts into bays" },
];

export default function ScanProgress({ current }: { current: ScanStep }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <section className="border border-line bg-bay p-6">
      <p className="tag text-amber mb-4">Disassembly in progress</p>
      <ul className="space-y-3">
        {STEPS.map((s, i) => {
          const done = i < idx;
          const active = i === idx;
          return (
            <li key={s.key} className="flex items-center gap-3 font-mono text-sm">
              <span
                className={
                  "w-4 h-4 flex items-center justify-center border " +
                  (done
                    ? "border-amber bg-amber text-shop"
                    : active
                    ? "border-amber scanning-dot bg-amber/30"
                    : "border-line")
                }
              >
                {done && <Check size={11} strokeWidth={3} />}
              </span>
              <span className={done ? "text-steel" : active ? "text-bright" : "text-dim/60"}>
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
