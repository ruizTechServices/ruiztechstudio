import type { RepoMeta, RepoRef, TreeEntry } from "../types";

const GH = "https://api.github.com";

export class GhError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function gh<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${GH}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      throw new GhError(
        "GitHub rate limit hit (60/hr anonymous). Add a personal access token in the panel below the input to raise it to 5,000/hr.",
        res.status
      );
    }
    if (res.status === 404) {
      throw new GhError(
        "Repo not found. Check the URL — private repos need a token with repo read access.",
        404
      );
    }
    throw new GhError(`GitHub API error (${res.status}).`, res.status);
  }
  return res.json() as Promise<T>;
}

interface RawRepo {
  full_name: string;
  description: string | null;
  default_branch: string;
  language: string | null;
  pushed_at: string;
  stargazers_count: number;
  html_url: string;
}

export async function getRepoMeta(ref: RepoRef, token?: string): Promise<RepoMeta> {
  const r = await gh<RawRepo>(`/repos/${ref.owner}/${ref.repo}`, token);
  return {
    fullName: r.full_name,
    description: r.description,
    defaultBranch: r.default_branch,
    language: r.language,
    pushedAt: r.pushed_at,
    stars: r.stargazers_count,
    htmlUrl: r.html_url,
  };
}

interface RawTree {
  tree: { path: string; type: string; size?: number }[];
  truncated: boolean;
}

export async function getTree(
  ref: RepoRef,
  branch: string,
  token?: string
): Promise<{ entries: TreeEntry[]; truncated: boolean }> {
  const r = await gh<RawTree>(
    `/repos/${ref.owner}/${ref.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    token
  );
  return {
    entries: r.tree
      .filter((e) => e.type === "blob" || e.type === "tree")
      .map((e) => ({ path: e.path, type: e.type as "blob" | "tree", size: e.size })),
    truncated: r.truncated,
  };
}

interface RawContent {
  content: string;
  encoding: string;
}

/** Returns parsed package.json or null when the repo has none. */
export async function getPackageJson(
  ref: RepoRef,
  branch: string,
  token?: string
): Promise<Record<string, unknown> | null> {
  try {
    const r = await gh<RawContent>(
      `/repos/${ref.owner}/${ref.repo}/contents/package.json?ref=${encodeURIComponent(branch)}`,
      token
    );
    if (r.encoding !== "base64") return null;
    return JSON.parse(atob(r.content.replace(/\n/g, ""))) as Record<string, unknown>;
  } catch (e) {
    if (e instanceof GhError && e.status === 404) return null;
    throw e;
  }
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

/** Fetch raw file content (UTF-8). GitHub contents API caps at ~1MB. */
export async function getFileContent(
  ref: RepoRef,
  branch: string,
  path: string,
  token?: string
): Promise<string> {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const r = await gh<RawContent>(
    `/repos/${ref.owner}/${ref.repo}/contents/${encoded}?ref=${encodeURIComponent(branch)}`,
    token
  );
  if (r.encoding !== "base64") {
    throw new GhError("File too large for the API (>1MB) — use the source link.", 413);
  }
  return decodeBase64Utf8(r.content);
}
