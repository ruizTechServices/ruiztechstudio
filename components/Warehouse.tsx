"use client";

import { useMemo, useRef, useState } from "react";
import type { WarehousePart } from "@/lib/types";
import { CATEGORY_META } from "@/lib/ui/categoryMeta";
import { buildSheetXml, partToXmlPrompt } from "@/lib/export/promptXml";
import {
  Check, ClipboardCopy, CloudDownload, CloudUpload, Download, ExternalLink, FileCode2,
  Search, Trash2, Upload, Warehouse as WarehouseIcon, X,
} from "lucide-react";

export default function Warehouse({ parts, onRemove, onClear, onImport, onPush, onPull }: {
  parts: WarehousePart[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onImport: (json: string) => boolean;
  onPush: () => Promise<string>;
  onPull: () => Promise<string>;
}) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return parts;
    return parts.filter(
      (p) =>
        p.path.toLowerCase().includes(needle) ||
        p.repo.toLowerCase().includes(needle) ||
        (p.code?.toLowerCase().includes(needle) ?? false)
    );
  }, [parts, q]);

  const flashMsg = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 1800);
  };

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashMsg(msg);
    } catch {
      flashMsg("clipboard blocked");
    }
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const copyBuildSheet = () => {
    const chosen = parts.filter((p) => selected.has(p.id));
    const list = chosen.length > 0 ? chosen : filtered;
    copy(buildSheetXml(list), `build sheet · ${list.length} parts`);
  };

  const exportJson = () => {
    const blob = new Blob(
      [JSON.stringify({ ruizTechStudio: "warehouse", version: 1, parts }, null, 2)],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ruiztechstudio-warehouse.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImport(String(reader.result ?? ""));
      flashMsg(ok ? "warehouse imported" : "invalid file");
    };
    reader.readAsText(file);
  };

  return (
    <section className="border border-amber/40 bg-bay">
      <div className="hazard h-1.5" />
      <div className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="stencil text-3xl font-bold text-bright flex items-center gap-2.5">
              <WarehouseIcon size={26} className="text-amber" /> The Warehouse
            </h2>
            <p className="font-mono text-xs text-dim mt-1">
              {parts.length} parts shelved across all your repos — search filenames AND code · push/pull syncs via private gist
            </p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="search warehouse…"
              spellCheck={false}
              className="bg-shop border border-line pl-9 pr-4 py-2 font-mono text-xs text-bright placeholder:text-dim/60 focus:outline-none focus:border-amber/70 w-full sm:w-64"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          <button
            onClick={copyBuildSheet}
            className="stencil bg-amber text-shop font-bold text-sm px-4 py-2 hover:bg-[#ffc04d] transition-colors"
          >
            Copy build sheet · {selected.size > 0 ? `${selected.size} selected` : "all shown"}
          </button>
          <button onClick={exportJson}
            className="flex items-center gap-1.5 border border-line text-steel hover:border-amber/60 hover:text-bright px-3 py-2 font-mono text-xs transition-colors">
            <Download size={13} /> export
          </button>
          <button onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 border border-line text-steel hover:border-amber/60 hover:text-bright px-3 py-2 font-mono text-xs transition-colors">
            <Upload size={13} /> import
          </button>
          <input
            ref={fileRef} type="file" accept="application/json" className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f);
              e.target.value = "";
            }}
          />
          <button onClick={async () => flashMsg(await onPush())}
            className="flex items-center gap-1.5 border border-line text-steel hover:border-amber/60 hover:text-bright px-3 py-2 font-mono text-xs transition-colors">
            <CloudUpload size={13} /> push cloud
          </button>
          <button onClick={async () => flashMsg(await onPull())}
            className="flex items-center gap-1.5 border border-line text-steel hover:border-amber/60 hover:text-bright px-3 py-2 font-mono text-xs transition-colors">
            <CloudDownload size={13} /> pull cloud
          </button>
          <button onClick={onClear} title="Clear warehouse"
            className="flex items-center gap-1.5 border border-line text-dim hover:text-[#f87171] hover:border-[#f87171]/50 px-3 py-2 font-mono text-xs transition-colors">
            <Trash2 size={13} /> clear
          </button>
          {flash && (
            <span className="font-mono text-xs text-amber flex items-center gap-1.5">
              <Check size={13} /> {flash}
            </span>
          )}
        </div>

        <ul className="space-y-1.5 max-h-[28rem] overflow-y-auto pr-1">
          {filtered.map((p) => {
            const meta = CATEGORY_META[p.category];
            const isSel = selected.has(p.id);
            return (
              <li
                key={p.id}
                className={
                  "flex items-center gap-3 border px-3 py-2.5 transition-colors " +
                  (isSel ? "border-amber/60 bg-amber/5" : "border-line bg-bay2")
                }
              >
                <button
                  onClick={() => toggle(p.id)}
                  className={
                    "w-4 h-4 shrink-0 border flex items-center justify-center transition-colors " +
                    (isSel ? "border-amber bg-amber text-shop" : "border-dim/60 hover:border-amber")
                  }
                  aria-label="select part"
                >
                  {isSel && <Check size={11} strokeWidth={3} />}
                </button>
                <span className="w-2 h-2 shrink-0" style={{ background: meta.color }} title={meta.label} />
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[12px] text-bright truncate">{p.name}</p>
                  <p className="font-mono text-[10px] text-dim truncate">
                    {p.repo} · {p.path} {p.code ? "" : "· code not cached"}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-amber shrink-0">{p.score}</span>
                <div className="flex items-center gap-2.5 shrink-0">
                  {p.code && (
                    <button onClick={() => copy(p.code!, "code copied")} title="Copy raw code"
                      className="text-dim hover:text-amber transition-colors">
                      <ClipboardCopy size={13} />
                    </button>
                  )}
                  <button onClick={() => copy(partToXmlPrompt(p), "XML prompt copied")} title="Copy as XML task prompt"
                    className="text-dim hover:text-amber transition-colors">
                    <FileCode2 size={13} />
                  </button>
                  <a href={p.blobUrl} target="_blank" rel="noopener noreferrer" title="View source"
                    className="text-dim hover:text-amber transition-colors">
                    <ExternalLink size={13} />
                  </a>
                  <button onClick={() => onRemove(p.id)} title="Remove from warehouse"
                    className="text-dim hover:text-[#f87171] transition-colors">
                    <X size={13} />
                  </button>
                </div>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="font-mono text-sm text-dim py-6 text-center border border-dashed border-line">
              No parts match.
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
