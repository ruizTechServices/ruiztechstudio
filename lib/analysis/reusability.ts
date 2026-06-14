import type { PartCategory } from "../types";

// Heuristic 0-100 score: how transplantable is this part into another project?

const BASE: Record<PartCategory, number> = {
  hook: 80, util: 80, auth: 72, component: 70, api: 55, db: 48,
  style: 25, other: 20, config: 18, route: 15, doc: 10, test: 8, asset: 5,
};

const GENERIC_TOKENS = [
  "button", "card", "modal", "dialog", "input", "select", "badge", "toast",
  "tooltip", "table", "tabs", "accordion", "avatar", "spinner", "loader",
  "navbar", "sidebar", "footer", "header", "form", "dropdown", "switch",
  "format", "parse", "fetch", "client", "utils", "helpers", "validate",
  "slug", "uuid", "date", "time", "debounce", "throttle", "logger",
  "storage", "http", "request", "use-", "cn.",
];

export const REUSE_THRESHOLD = 60;

export function repoNameTokens(repo: string): string[] {
  return repo.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3);
}

export function scoreReusability(
  path: string,
  category: PartCategory,
  repoTokens: string[]
): number {
  let s = BASE[category];
  const lower = path.toLowerCase();
  const file = lower.split("/").pop() ?? lower;

  if (/(^|\/)ui\//.test(lower)) s += 12;                       // shadcn-style ui kits
  if (/(^|\/)(lib|utils|helpers|hooks)\//.test(lower)) s += 6; // intentional shared code
  if (GENERIC_TOKENS.some((g) => file.includes(g))) s += 8;   // generic naming travels well
  if (repoTokens.some((t) => file.includes(t))) s -= 15;      // project-branded = entangled
  if (lower.split("/").length > 6) s -= 5;                    // deep nesting = coupling smell

  return Math.max(0, Math.min(100, s));
}
