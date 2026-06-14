import type { ScanResult } from "@/lib/types";
import { foremanNotes } from "@/lib/analysis/signals";
import StackBadges from "./StackBadges";
import { Check, X, Star, GitBranch, Wrench } from "lucide-react";

function SignalRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2 font-mono text-[12px]">
      <span className={ok ? "text-amber" : "text-dim/60"}>
        {ok ? <Check size={13} strokeWidth={3} /> : <X size={13} />}
      </span>
      <span className={ok ? "text-steel" : "text-dim/60"}>{label}</span>
    </li>
  );
}

export default function StatusPanel({ result }: { result: ScanResult }) {
  const { meta, signals, stack } = result;
  const reusableCount = result.parts.filter((p) => p.reusable).length;
  const notes = foremanNotes(signals, result.truncated);
  const pushed = new Date(meta.pushedAt).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <section className="border border-line bg-bay p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <p className="tag text-dim mb-2">Vehicle on the lift</p>
          <h2 className="stencil text-4xl font-extrabold text-bright break-all">
            <a href={meta.htmlUrl} target="_blank" rel="noopener noreferrer" className="hover:text-amber transition-colors">
              {meta.fullName}
            </a>
          </h2>
          {meta.description && (
            <p className="mt-2 text-sm text-steel">{meta.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[12px] text-dim">
            <span className="flex items-center gap-1.5"><GitBranch size={12} /> {meta.defaultBranch}</span>
            <span className="flex items-center gap-1.5"><Star size={12} /> {meta.stars}</span>
            {meta.language && <span>{meta.language}</span>}
            <span>last push {pushed}</span>
          </div>
          <div className="mt-4">
            <StackBadges stack={stack} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 max-w-md">
            {[
              [result.totalFiles, "files scanned"],
              [result.parts.length, "parts catalogued"],
              [reusableCount, "shelf-ready"],
            ].map(([n, label]) => (
              <div key={label} className="border border-line bg-bay2 px-3 py-2.5">
                <p className="stencil text-2xl font-bold text-amber">{n}</p>
                <p className="tag text-dim mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:w-80 shrink-0 space-y-5">
          <div>
            <p className="tag text-dim mb-2.5">Inspection checklist</p>
            <ul className="space-y-1.5">
              <SignalRow ok={signals.readme} label="README" />
              <SignalRow ok={signals.tests} label="tests" />
              <SignalRow ok={signals.ci} label="CI workflow" />
              <SignalRow ok={signals.envExample} label=".env.example" />
              <SignalRow ok={signals.docsFolder} label="/docs folder" />
              <SignalRow ok={signals.license} label="license" />
            </ul>
          </div>
          <div className="border border-amber/30 bg-amber/5 p-3.5">
            <p className="tag text-amber mb-2 flex items-center gap-1.5">
              <Wrench size={12} /> Foreman&apos;s notes
            </p>
            <ul className="space-y-1.5">
              {notes.map((n) => (
                <li key={n} className="text-[12px] text-steel leading-snug">— {n}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
