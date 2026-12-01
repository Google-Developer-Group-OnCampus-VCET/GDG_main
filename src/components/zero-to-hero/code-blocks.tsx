"use client";

import { useState } from "react";
import type {
  AiPromptBlock,
  CodeSnippetBlock,
  ImplementationBadge,
  PlatformCommand,
} from "@/content/zero-to-hero/types";

export function StatusBadge({ badge }: { badge?: ImplementationBadge }) {
  if (!badge) return null;
  const map: Record<ImplementationBadge, { label: string; classes: string }> = {
    required: {
      label: "Required Day 1",
      classes: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25",
    },
    optional: {
      label: "Optional Extension",
      classes: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/25",
    },
    "future-day-2": {
      label: "Day 2 Preview (AI Team)",
      classes: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    },
    "future-day-3": {
      label: "Day 3 Preview (Cloud Team)",
      classes: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
    },
    "day-4-showcase": {
      label: "Day 4 Showcase",
      classes: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
    },
  };
  const cfg = map[badge];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-current/15 bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
    >
      <span className="material-symbols-outlined text-[14px]">
        {copied ? "check" : "content_copy"}
      </span>
      <span>{copied ? "Copied!" : label}</span>
    </button>
  );
}

export function CommandBlockCard({ cmd }: { cmd: PlatformCommand }) {
  const hasPlatforms = Boolean(cmd.windowsPowershell || cmd.windowsCmd || cmd.macLinux);
  const availableTabs: { id: "ps" | "cmd" | "unix"; label: string; text: string }[] = [];
  if (cmd.windowsPowershell) {
    availableTabs.push({ id: "ps", label: "PowerShell", text: cmd.windowsPowershell });
  }
  if (cmd.windowsCmd) {
    availableTabs.push({ id: "cmd", label: "Windows CMD", text: cmd.windowsCmd });
  }
  if (cmd.macLinux) {
    availableTabs.push({ id: "unix", label: "macOS / Linux", text: cmd.macLinux });
  }

  const [activeTab, setActiveTab] = useState<"ps" | "cmd" | "unix">(
    availableTabs[0]?.id ?? "ps"
  );

  const displayedCommand = hasPlatforms
    ? availableTabs.find((t) => t.id === activeTab)?.text || availableTabs[0]?.text || ""
    : cmd.command || "";

  return (
    <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[var(--z2h-border)] bg-[var(--z2h-muted)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[16px] text-[#1a73e8]">terminal</span>
          <span className="text-xs font-semibold text-[var(--z2h-fg)]">{cmd.label}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {hasPlatforms && availableTabs.length > 1 ? (
            <div className="flex items-center rounded-lg border border-[var(--z2h-border)] bg-[var(--z2h-bg)] p-0.5">
              {availableTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? "bg-[#1a73e8] text-white"
                      : "text-[var(--z2h-fg-muted)] hover:text-[var(--z2h-fg)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : null}
          <CopyButton text={displayedCommand} label="Copy Command" />
        </div>
      </div>

      <div className="bg-[#0f172a] text-[#e2e8f0] px-4 py-3 overflow-x-auto">
        <pre className="text-xs sm:text-[13px] font-mono leading-relaxed whitespace-pre">
          <code>{displayedCommand}</code>
        </pre>
      </div>

      <div className="px-4 py-3 space-y-2 text-xs">
        <p className="text-[var(--z2h-fg-muted)] leading-relaxed">{cmd.explanation}</p>
        {cmd.expectedOutput ? (
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-3 py-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block mb-1">
              Expected Output
            </span>
            <pre className="font-mono text-[11px] text-[var(--z2h-fg)] whitespace-pre-wrap overflow-x-auto">
              {cmd.expectedOutput}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function CodeSnippetCard({ snippet }: { snippet: CodeSnippetBlock }) {
  return (
    <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[var(--z2h-border)] bg-[var(--z2h-muted)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-bold text-[var(--z2h-fg)]">
            {snippet.filename}
          </span>
          <span className="px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[10px] font-mono uppercase text-[var(--z2h-fg-muted)]">
            {snippet.language}
          </span>
          <StatusBadge badge={snippet.badge} />
        </div>
        <CopyButton text={snippet.code} label="Copy Code" />
      </div>

      <div className="px-4 py-2.5 border-b border-[var(--z2h-border)] text-xs text-[var(--z2h-fg-muted)]">
        {snippet.description}
      </div>

      <div className="bg-[#0f172a] text-[#e2e8f0] px-4 py-3.5 overflow-x-auto max-h-[520px]">
        <pre className="text-xs font-mono leading-relaxed whitespace-pre">
          <code>{snippet.code}</code>
        </pre>
      </div>

      {snippet.keyTakeaways && snippet.keyTakeaways.length > 0 ? (
        <ul className="px-4 py-3 bg-[var(--z2h-muted)]/50 border-t border-[var(--z2h-border)] space-y-1 text-xs text-[var(--z2h-fg-muted)]">
          {snippet.keyTakeaways.map((note, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-[#1a73e8] font-bold">•</span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function AiPromptCard({ promptBlock }: { promptBlock: AiPromptBlock }) {
  return (
    <div className="rounded-xl border border-[#1a73e8]/35 bg-[#1a73e8]/[0.04] dark:bg-[#1a73e8]/10 overflow-hidden">
      <div className="px-4 py-3 border-b border-[#1a73e8]/20 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-[#1a73e8]">
            smart_toy
          </span>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-[var(--z2h-fg)]">
              {promptBlock.title}
            </h4>
            <p className="text-[11px] text-[var(--z2h-fg-muted)]">
              {promptBlock.whenToUse} · Works in ChatGPT, Claude, Gemini &amp; Cursor
            </p>
          </div>
        </div>
        <CopyButton text={promptBlock.prompt} label="Copy Prompt" />
      </div>

      <div className="p-4">
        <pre className="text-xs font-mono whitespace-pre-wrap text-[var(--z2h-fg)] leading-relaxed bg-[var(--z2h-card)] border border-[var(--z2h-border)] rounded-lg p-3.5 overflow-x-auto">
          {promptBlock.prompt}
        </pre>
      </div>
    </div>
  );
}
