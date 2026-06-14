import type { WarehousePart } from "../types";

const KEY = "rts-warehouse";
const MAX_PARTS = 120;
export const MAX_CODE_CHARS = 60_000;

function safeStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadWarehouse(): WarehousePart[] {
  const ls = safeStorage();
  if (!ls) return [];
  try {
    return JSON.parse(ls.getItem(KEY) ?? "[]") as WarehousePart[];
  } catch {
    return [];
  }
}

function persist(parts: WarehousePart[]): WarehousePart[] {
  try {
    safeStorage()?.setItem(KEY, JSON.stringify(parts));
  } catch {
    // quota exceeded — drop oldest cached code blobs and retry once
    const slimmed = parts.map((p, i) => (i > 40 ? { ...p, code: null } : p));
    try {
      safeStorage()?.setItem(KEY, JSON.stringify(slimmed));
      return slimmed;
    } catch {
      /* give up silently */
    }
  }
  return parts;
}

export function shelvePart(part: WarehousePart): WarehousePart[] {
  const rest = loadWarehouse().filter((p) => p.id !== part.id);
  return persist([part, ...rest].slice(0, MAX_PARTS));
}

export function removePart(id: string): WarehousePart[] {
  return persist(loadWarehouse().filter((p) => p.id !== id));
}

export function clearWarehouse(): void {
  safeStorage()?.removeItem(KEY);
}

export function exportWarehouseJson(): string {
  return JSON.stringify({ ruizTechStudio: "warehouse", version: 1, parts: loadWarehouse() }, null, 2);
}

export function importWarehouseJson(json: string): WarehousePart[] | null {
  try {
    const data = JSON.parse(json) as { parts?: WarehousePart[] };
    if (!Array.isArray(data.parts)) return null;
    const valid = data.parts.filter(
      (p) => typeof p?.id === "string" && typeof p?.path === "string" && typeof p?.name === "string"
    );
    const existing = loadWarehouse();
    const merged = [...valid, ...existing.filter((e) => !valid.some((v) => v.id === e.id))];
    return persist(merged.slice(0, MAX_PARTS));
  } catch {
    return null;
  }
}
