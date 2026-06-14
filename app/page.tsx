"use client";

import { useEffect, useState } from "react";
import RepoInput from "@/components/RepoInput";
import ScanProgress from "@/components/ScanProgress";
import StatusPanel from "@/components/StatusPanel";
import PartsBays from "@/components/PartsBays";
import SystemMap from "@/components/SystemMap";
import GarageShelf from "@/components/GarageShelf";
import Warehouse from "@/components/Warehouse";
import Recommendations from "@/components/Recommendations";
import ErrorCard from "@/components/ErrorCard";
import { parseRepoUrl } from "@/lib/github/parseRepoUrl";
import { getFileContent } from "@/lib/github/api";
import { pullWarehouse, pushWarehouse } from "@/lib/github/gistSync";
import { scanRepo } from "@/lib/analysis/scan";
import { countInternalDeps } from "@/lib/analysis/recommend";
import { clearShelf, loadShelf, loadToken, saveToken, saveToShelf } from "@/lib/storage/garage";
import {
  clearWarehouse, importWarehouseJson, loadWarehouse, MAX_CODE_CHARS, removePart, shelvePart,
} from "@/lib/storage/warehouse";
import type { Part, ScanResult, ScanStep, ShelfEntry, WarehousePart } from "@/lib/types";

type Phase =
  | { kind: "idle" }
  | { kind: "scanning"; step: ScanStep }
  | { kind: "done"; result: ScanResult }
  | { kind: "error"; message: string };

export default function Home() {
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [token, setToken] = useState("");
  const [shelf, setShelf] = useState<ShelfEntry[]>([]);
  const [warehouse, setWarehouse] = useState<WarehousePart[]>([]);

  useEffect(() => {
    setShelf(loadShelf());
    setToken(loadToken());
    setWarehouse(loadWarehouse());
  }, []);

  const handleToken = (t: string) => {
    setToken(t);
    saveToken(t);
  };

  const handleScan = async (url: string) => {
    const ref = parseRepoUrl(url);
    if (!ref) {
      setPhase({ kind: "error", message: "That doesn't look like a GitHub repo. Try a full URL or owner/repo." });
      return;
    }
    setPhase({ kind: "scanning", step: "meta" });
    try {
      const result = await scanRepo(ref, token || undefined, (step) =>
        setPhase({ kind: "scanning", step })
      );
      setShelf(
        saveToShelf({
          fullName: result.meta.fullName,
          url: result.meta.htmlUrl,
          scannedAt: result.scannedAt,
          reusableCount: result.parts.filter((p) => p.reusable).length,
          totalFiles: result.totalFiles,
        })
      );
      setPhase({ kind: "done", result });
    } catch (e) {
      setPhase({
        kind: "error",
        message: e instanceof Error ? e.message : "Unknown failure on the lift.",
      });
    }
  };

  /** Lazy single-file fetch — 1 GitHub API call, only on demand. */
  const fetchCode = async (part: Part): Promise<string> => {
    if (phase.kind !== "done") throw new Error("No repo on the lift.");
    const { ref, meta } = phase.result;
    return getFileContent(ref, meta.defaultBranch, part.path, token || undefined);
  };

  /** Shelve part into the warehouse, caching its code when possible. */
  const shelve = async (part: Part): Promise<boolean> => {
    if (phase.kind !== "done") return false;
    const { ref, meta } = phase.result;
    let code: string | null = null;
    try {
      code = await getFileContent(ref, meta.defaultBranch, part.path, token || undefined);
      if (code.length > MAX_CODE_CHARS) code = null; // too big to cache — keep metadata only
    } catch {
      code = null; // rate-limited or oversized; part is still shelved with its source link
    }
    setWarehouse(
      shelvePart({
        id: `${meta.fullName}:${part.path}`,
        name: part.name,
        path: part.path,
        category: part.category,
        score: part.score,
        repo: meta.fullName,
        branch: meta.defaultBranch,
        blobUrl: part.blobUrl,
        code,
        savedAt: Date.now(),
        internalDeps: code ? countInternalDeps(code) : null,
      })
    );
    return true;
  };

  const cloudPush = async (): Promise<string> => {
    if (!token) return "add a GitHub token first (classic, gist scope)";
    try {
      await pushWarehouse(token, warehouse);
      return `pushed ${warehouse.length} parts to your private gist`;
    } catch (e) {
      return e instanceof Error ? e.message : "push failed";
    }
  };

  const cloudPull = async (): Promise<string> => {
    if (!token) return "add a GitHub token first (classic, gist scope)";
    try {
      const json = await pullWarehouse(token);
      if (!json) return "no cloud warehouse yet — push first";
      const merged = importWarehouseJson(json);
      if (!merged) return "cloud data invalid";
      setWarehouse(merged);
      return "pulled & merged from cloud";
    } catch (e) {
      return e instanceof Error ? e.message : "pull failed";
    }
  };

  const busy = phase.kind === "scanning";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line">
        <div className="hazard h-2" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-end justify-between">
          <div>
            <h1 className="stencil text-4xl sm:text-5xl font-extrabold text-bright leading-none">
              ruiz<span className="text-amber">Tech</span>Studio
            </h1>
            <p className="tag text-dim mt-1.5">The Garage · disassemble repos · shelve parts · build faster</p>
          </div>
          <span className="tag hidden sm:block border border-amber/50 text-amber px-2.5 py-1">v2.1</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <RepoInput busy={busy} token={token} onTokenChange={handleToken} onScan={handleScan} />

        <GarageShelf
          shelf={shelf}
          busy={busy}
          onPick={handleScan}
          onClear={() => {
            clearShelf();
            setShelf([]);
          }}
        />

        <Warehouse
          parts={warehouse}
          onRemove={(id) => setWarehouse(removePart(id))}
          onClear={() => {
            clearWarehouse();
            setWarehouse([]);
          }}
          onImport={(json) => {
            const merged = importWarehouseJson(json);
            if (!merged) return false;
            setWarehouse(merged);
            return true;
          }}
          onPush={cloudPush}
          onPull={cloudPull}
        />

        {phase.kind === "scanning" && <ScanProgress current={phase.step} />}
        {phase.kind === "error" && <ErrorCard message={phase.message} />}
        {phase.kind === "done" && (
          <>
            <StatusPanel result={phase.result} />
            <Recommendations result={phase.result} warehouse={warehouse} />
            <PartsBays result={phase.result} fetchCode={fetchCode} shelve={shelve} />
            <SystemMap result={phase.result} />
          </>
        )}

        {phase.kind === "idle" && (
          <section className="border border-dashed border-line p-10 text-center">
            <p className="stencil text-2xl text-dim">The lift is empty</p>
            <p className="font-mono text-xs text-dim/70 mt-2 max-w-xl mx-auto leading-relaxed">
              Drive a repo in. Robot arms strip it into bays. Hit <span className="text-amber">shelve</span> on
              the parts worth keeping — they go to your Warehouse, with their code. Select parts there, copy a
              build sheet, and hand it to your AI to assemble the next car.
            </p>
          </section>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <p className="tag text-dim">ruizTechServices LLC · NYC</p>
          <p className="font-mono text-[11px] text-dim/70">
            scans run in your browser · warehouse lives in localStorage · export it to keep it
          </p>
        </div>
      </footer>
    </div>
  );
}
