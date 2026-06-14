import type { RepoRef } from "../types";

/** Accepts full GitHub URLs, git URLs, or "owner/repo" shorthand. */
export function parseRepoUrl(input: string): RepoRef | null {
  const t = input.trim().replace(/\.git$/, "").replace(/\/+$/, "");
  if (!t) return null;
  const url = t.match(/github\.com[/:]([\w.-]+)\/([\w.-]+)/i);
  if (url) return { owner: url[1], repo: url[2] };
  const short = t.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (short) return { owner: short[1], repo: short[2] };
  return null;
}
