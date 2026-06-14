"use client";

import type { ShelfEntry } from "@/lib/types";
import { Car, Trash2 } from "lucide-react";

export default function GarageShelf({ shelf, busy, onPick, onClear }: {
  shelf: ShelfEntry[];
  busy: boolean;
  onPick: (url: string) => void;
  onClear: () => void;
}) {
  if (shelf.length === 0) return null;
  return (
    <section className="border border-line bg-bay p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="tag text-dim flex items-center gap-1.5">
          <Car size={12} /> Cars in your garage — tap to re-scan
        </p>
        <button onClick={onClear} className="text-dim hover:text-amber transition-colors" title="Clear shelf">
          <Trash2 size={13} />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {shelf.map((e) => (
          <button
            key={e.fullName}
            disabled={busy}
            onClick={() => onPick(e.url)}
            className="border border-line bg-bay2 hover:border-amber/60 px-3 py-1.5 font-mono text-[12px] text-steel hover:text-bright transition-colors disabled:opacity-40"
          >
            {e.fullName}
            <span className="text-dim ml-2">{e.reusableCount}⚙</span>
          </button>
        ))}
      </div>
    </section>
  );
}
