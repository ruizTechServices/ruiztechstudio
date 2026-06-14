import { GhError } from "./api";
import type { WarehousePart } from "../types";

// v2 cloud sync: the warehouse lives in a private GitHub Gist.
// Zero backend, zero new accounts — reuses the user's existing PAT (classic, gist scope).

const GH = "https://api.github.com";
const FILENAME = "ruiztechstudio-warehouse.json";

async function gist<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${GH}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) {
    if ([401, 403, 404].includes(res.status))
      throw new GhError("Gist API rejected the token — use a CLASSIC token with the 'gist' scope.", res.status);
    throw new GhError(`GitHub Gist API error (${res.status}).`, res.status);
  }
  return res.json() as Promise<T>;
}

interface GistSummary { id: string; files: Record<string, { filename: string }>; }
interface GistFull { files: Record<string, { content?: string; truncated?: boolean; raw_url: string }>; }

async function findWarehouseGistId(token: string): Promise<string | null> {
  const gists = await gist<GistSummary[]>("/gists?per_page=100", token);
  return gists.find((g) => Object.keys(g.files).includes(FILENAME))?.id ?? null;
}

export async function pushWarehouse(token: string, parts: WarehousePart[]): Promise<void> {
  const content = JSON.stringify({ ruizTechStudio: "warehouse", version: 1, parts }, null, 2);
  const body = JSON.stringify({
    description: "ruizTechStudio warehouse (auto-synced)",
    public: false,
    files: { [FILENAME]: { content } },
  });
  const id = await findWarehouseGistId(token);
  if (id) await gist(`/gists/${id}`, token, { method: "PATCH", body });
  else await gist("/gists", token, { method: "POST", body });
}

/** Returns the warehouse JSON string from the cloud gist, or null when none exists. */
export async function pullWarehouse(token: string): Promise<string | null> {
  const id = await findWarehouseGistId(token);
  if (!id) return null;
  const g = await gist<GistFull>(`/gists/${id}`, token);
  const f = g.files[FILENAME];
  if (!f) return null;
  if (f.truncated || f.content === undefined) return (await fetch(f.raw_url)).text();
  return f.content;
}
