import type { PartCategory, ScanResult, WarehousePart } from "../types";
import { BAY_ORDER, CATEGORY_META } from "../ui/categoryMeta";

export interface Recommendation {
  category: PartCategory;
  reason: string;
  parts: WarehousePart[];
}

/**
 * Module 4 lite: diff the scanned repo against the warehouse.
 * Deterministic — suggests shelf parts ONLY for categories this repo completely lacks,
 * from OTHER repos, ranked by low entanglement then score.
 */
export function recommend(result: ScanResult, warehouse: WarehousePart[]): Recommendation[] {
  const out: Recommendation[] = [];
  for (const cat of BAY_ORDER) {
    if ((result.counts[cat] ?? 0) > 0) continue; // repo already has this — no noise
    const parts = warehouse
      .filter((p) => p.category === cat && p.repo !== result.meta.fullName)
      .sort(
        (a, b) =>
          (a.internalDeps ?? 9) - (b.internalDeps ?? 9) || b.score - a.score
      )
      .slice(0, 4);
    if (parts.length === 0) continue;
    out.push({
      category: cat,
      reason: `no ${CATEGORY_META[cat].label.toLowerCase()}s in this repo — your shelf has proven ones`,
      parts,
    });
  }
  return out;
}

/** Count imports pulling from inside the source project (relative or @/ alias). */
export function countInternalDeps(code: string): number {
  const imports = code.match(/^\s*(import|export)\s[^;]*?from\s+["'][^"']+["']/gm) ?? [];
  return imports.filter((l) => /from\s+["'](\.|@\/)/.test(l)).length;
}
