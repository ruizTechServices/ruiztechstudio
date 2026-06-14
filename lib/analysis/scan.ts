import { getPackageJson, getRepoMeta, getTree } from "../github/api";
import type { Part, PartCategory, RepoRef, ScanResult, ScanStep } from "../types";
import { classifyFile } from "./classify";
import { repoNameTokens, REUSE_THRESHOLD, scoreReusability } from "./reusability";
import { deriveSignals } from "./signals";
import { detectStack } from "./stack";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Orchestrates a full scan: 3 GitHub API calls + pure local analysis. */
export async function scanRepo(
  ref: RepoRef,
  token: string | undefined,
  onStep: (step: ScanStep) => void
): Promise<ScanResult> {
  onStep("meta");
  const meta = await getRepoMeta(ref, token);

  onStep("tree");
  const { entries, truncated } = await getTree(ref, meta.defaultBranch, token);

  onStep("pkg");
  const pkg = await getPackageJson(ref, meta.defaultBranch, token);

  onStep("classify");
  await wait(350); // let the UI breathe — the work below is instant
  const tokens = repoNameTokens(ref.repo);
  const blobs = entries.filter((e) => e.type === "blob");
  const parts: Part[] = blobs.map((e) => {
    const category = classifyFile(e.path);
    const score = scoreReusability(e.path, category, tokens);
    const name = e.path.split("/").pop() ?? e.path;
    return {
      path: e.path,
      name,
      dir: e.path.includes("/") ? e.path.slice(0, e.path.lastIndexOf("/")) : ".",
      category,
      score,
      reusable: score >= REUSE_THRESHOLD,
      blobUrl: `${meta.htmlUrl}/blob/${meta.defaultBranch}/${e.path}`,
    };
  });

  onStep("organize");
  await wait(350);
  const counts = Object.fromEntries(
    (["component","hook","util","api","auth","db","route","config","style","test","doc","asset","other"] as PartCategory[])
      .map((c) => [c, parts.filter((p) => p.category === c).length])
  ) as Record<PartCategory, number>;

  return {
    ref,
    meta,
    stack: detectStack(pkg, entries),
    signals: deriveSignals(entries),
    parts,
    counts,
    totalFiles: blobs.length,
    truncated,
    scannedAt: Date.now(),
  };
}
