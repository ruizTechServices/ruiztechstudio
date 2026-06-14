"use client";

import { useState } from "react";
import { ChevronDown, KeyRound } from "lucide-react";

interface Props {
  busy: boolean;
  token: string;
  onTokenChange: (t: string) => void;
  onScan: (url: string) => void;
}

const DEFAULT_REPO = "https://github.com/ruizTechServices/studio-1";

export default function RepoInput({ busy, token, onTokenChange, onScan }: Props) {
  const [url, setUrl] = useState(DEFAULT_REPO);
  const [showToken, setShowToken] = useState(false);

  return (
    <section className="border border-line bg-bay">
      <div className="hazard h-1.5" />
      <div className="p-5 sm:p-6">
        <p className="tag text-dim mb-3">Service entrance // drive a repo onto the lift</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !busy) onScan(url);
            }}
            placeholder="https://github.com/owner/repo  —  or just owner/repo"
            spellCheck={false}
            className="flex-1 bg-shop border border-line px-4 py-3 font-mono text-sm text-bright placeholder:text-dim/60 focus:outline-none focus:border-amber/70"
          />
          <button
            onClick={() => onScan(url)}
            disabled={busy}
            className="stencil bg-amber text-shop font-bold text-lg px-8 py-3 hover:bg-[#ffc04d] active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {busy ? "On the lift…" : "Drive it in"}
          </button>
        </div>

        <button
          onClick={() => setShowToken((s) => !s)}
          className="mt-4 flex items-center gap-2 text-dim hover:text-steel text-xs font-mono transition-colors"
        >
          <KeyRound size={13} />
          GitHub token (optional — private repos &amp; 5,000 req/hr)
          <ChevronDown size={13} className={showToken ? "rotate-180 transition-transform" : "transition-transform"} />
        </button>
        {showToken && (
          <div className="mt-3">
            <input
              type="password"
              value={token}
              onChange={(e) => onTokenChange(e.target.value)}
              placeholder="ghp_… (stored only in this browser's localStorage)"
              spellCheck={false}
              className="w-full sm:w-2/3 bg-shop border border-line px-4 py-2.5 font-mono text-xs text-bright placeholder:text-dim/60 focus:outline-none focus:border-amber/70"
            />
            <p className="mt-2 text-[11px] text-dim font-mono">
              Sent only to api.github.com from your browser. Never touches any other server.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
