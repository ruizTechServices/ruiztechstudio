import type { Signals, TreeEntry } from "../types";

export function deriveSignals(entries: TreeEntry[]): Signals {
  const paths = entries.map((e) => e.path.toLowerCase());
  const has = (fn: (p: string) => boolean) => paths.some(fn);
  return {
    readme: has((p) => p === "readme.md" || p === "readme"),
    tests: has((p) => /(^|\/)(__tests__|tests?|e2e)\//.test(p) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(p)),
    ci: has((p) => p.startsWith(".github/workflows/")),
    envExample: has((p) => p.includes(".env.example") || p.includes(".env.local.example")),
    docsFolder: has((p) => p.startsWith("docs/")),
    license: has((p) => p.startsWith("license")),
  };
}

/** Deterministic "shop foreman" suggestions derived from missing signals. */
export function foremanNotes(s: Signals, truncated: boolean): string[] {
  const notes: string[] = [];
  if (!s.readme) notes.push("No README on file — write one so future-you can recover context fast.");
  if (!s.tests) notes.push("No test bay detected — even a smoke test protects reusable parts.");
  if (!s.envExample) notes.push("No .env.example — document required env vars before you forget them.");
  if (!s.ci) notes.push("No CI workflow — a basic build check on push catches breakage early.");
  if (!s.docsFolder) notes.push("No /docs folder — your studio-2 spec calls for one.");
  if (truncated) notes.push("Repo tree was truncated by GitHub (very large repo) — part counts are partial.");
  if (notes.length === 0) notes.push("Clean bill of health. This car is road-ready.");
  return notes;
}
