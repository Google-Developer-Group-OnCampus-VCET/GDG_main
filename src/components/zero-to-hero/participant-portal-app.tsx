"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GdgLogo } from "@/components/gdg-logo";
import {
  AiPromptCard,
  CodeSnippetCard,
  CommandBlockCard,
  CopyButton,
  StatusBadge,
} from "@/components/zero-to-hero/code-blocks";
import type {
  HandbookModule,
  HandbookPayload,
  ModuleGroup,
} from "@/content/zero-to-hero/types";
import type { ParticipantWindowEvaluation } from "@/types";

interface ParticipantPortalAppProps {
  handbook: HandbookPayload;
  evaluation: ParticipantWindowEvaluation;
}

type SpecialView = "prompts-library" | "troubleshooting" | "resources";
type ActiveRoute = { kind: "module"; slug: string } | { kind: "special"; view: SpecialView };

interface StoredProgress {
  completedIds: string[];
  lastVisitedSlug: string;
  lastCompletedSlug: string | null;
}

const PROGRESS_STORAGE_KEY = "gdg_z2h_participant_progress_v1";
const THEME_STORAGE_KEY = "gdg_z2h_theme_v1";

const DEFAULT_PROGRESS: StoredProgress = {
  completedIds: [],
  lastVisitedSlug: "welcome",
  lastCompletedSlug: null,
};

export function ParticipantPortalApp({
  handbook,
  evaluation,
}: ParticipantPortalAppProps) {
  const router = useRouter();
  const [route, setRoute] = useState<ActiveRoute>({ kind: "module", slug: "welcome" });
  const [progress, setProgress] = useState<StoredProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSectionId, setActiveSectionId] = useState<string>("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Troubleshooting filters
  const [tsQuery, setTsQuery] = useState("");
  const [tsCategory, setTsCategory] = useState<string>("All");

  // Prompt library filter
  const [promptQuery, setPromptQuery] = useState("");

  // Load persisted anonymous participant progress & theme
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark") setIsDark(true);

        const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredProgress>;
          setProgress({
            completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
            lastVisitedSlug:
              typeof parsed.lastVisitedSlug === "string" &&
              handbook.modules.some((m) => m.slug === parsed.lastVisitedSlug)
                ? parsed.lastVisitedSlug
                : "welcome",
            lastCompletedSlug:
              typeof parsed.lastCompletedSlug === "string" ? parsed.lastCompletedSlug : null,
          });
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [handbook.modules]);

  // Save progress changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress, hydrated]);

  // Keyboard shortcut Ctrl+K / Cmd+K for documentation search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentModule: HandbookModule | null = useMemo(() => {
    if (route.kind !== "module") return null;
    return (
      handbook.modules.find((m) => m.slug === route.slug) ?? handbook.modules[0] ?? null
    );
  }, [handbook.modules, route]);

  // Track active heading in right-side TOC
  useEffect(() => {
    if (!currentModule) return;
    const ids = [...currentModule.sections.map((s) => s.id), "module-checklist"];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0.05 }
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [currentModule]);

  const resolvedActiveSectionId = useMemo(() => {
    if (!currentModule) return "";
    const ids = [...currentModule.sections.map((s) => s.id), "module-checklist"];
    return activeSectionId && ids.includes(activeSectionId)
      ? activeSectionId
      : ids[0] || "";
  }, [activeSectionId, currentModule]);

  const allChecklistIds = useMemo(
    () => handbook.modules.flatMap((m) => m.checklist.map((c) => c.id)),
    [handbook.modules]
  );

  const completedSet = useMemo(() => new Set(progress.completedIds), [progress.completedIds]);

  const totalSteps = allChecklistIds.length;
  const completedStepsCount = allChecklistIds.filter((id) => completedSet.has(id)).length;
  const overallPercent = totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0;

  function navigateToModule(slug: string, sectionId?: string) {
    setRoute({ kind: "module", slug });
    setProgress((prev) => ({ ...prev, lastVisitedSlug: slug }));
    setMobileMenuOpen(false);
    setSearchOpen(false);
    requestAnimationFrame(() => {
      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  function navigateToSpecial(view: SpecialView) {
    setRoute({ kind: "special", view });
    setMobileMenuOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleChecklistItem(itemId: string, moduleSlug: string) {
    setProgress((prev) => {
      const exists = prev.completedIds.includes(itemId);
      const nextIds = exists
        ? prev.completedIds.filter((id) => id !== itemId)
        : [...prev.completedIds, itemId];
      return {
        ...prev,
        completedIds: nextIds,
        lastCompletedSlug: exists ? prev.lastCompletedSlug : moduleSlug,
      };
    });
  }

  function handleResetProgress() {
    setProgress(DEFAULT_PROGRESS);
    setConfirmReset(false);
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  function toggleTheme() {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // Ignore
      }
      return next;
    });
  }

  async function handleSignOut() {
    setLoggingOut(true);
    try {
      await fetch("/api/zero-to-hero/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const resumeSlug = useMemo(() => {
    if (progress.lastCompletedSlug) {
      const idx = handbook.modules.findIndex((m) => m.slug === progress.lastCompletedSlug);
      if (idx >= 0) {
        const currentMod = handbook.modules[idx];
        const allDone = currentMod.checklist.every((c) => completedSet.has(c.id));
        if (allDone && handbook.modules[idx + 1]) {
          return handbook.modules[idx + 1].slug;
        }
        return currentMod.slug;
      }
    }
    return progress.lastVisitedSlug || "welcome";
  }, [completedSet, handbook.modules, progress.lastCompletedSlug, progress.lastVisitedSlug]);

  // Global search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      title: string;
      subtitle: string;
      category: string;
      onSelect: () => void;
    }[] = [];

    for (const mod of handbook.modules) {
      if (
        mod.title.toLowerCase().includes(q) ||
        mod.shortExplanation.toLowerCase().includes(q)
      ) {
        results.push({
          id: `mod-${mod.id}`,
          title: mod.title,
          subtitle: mod.shortExplanation,
          category: mod.dayTag,
          onSelect: () => navigateToModule(mod.slug),
        });
      }
      for (const sec of mod.sections) {
        if (
          sec.title.toLowerCase().includes(q) ||
          sec.explanation.some((p) => p.toLowerCase().includes(q))
        ) {
          results.push({
            id: `sec-${mod.id}-${sec.id}`,
            title: `${mod.sectionNumber || ""} · ${sec.title}`,
            subtitle: sec.objective || sec.explanation[0] || mod.title,
            category: mod.navLabel,
            onSelect: () => navigateToModule(mod.slug, sec.id),
          });
        }
      }
    }

    for (const p of handbook.promptsLibrary) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.whenToUse.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q)
      ) {
        results.push({
          id: `pr-${p.id}`,
          title: p.title,
          subtitle: p.whenToUse,
          category: "AI Prompt",
          onSelect: () => {
            setPromptQuery(q);
            navigateToSpecial("prompts-library");
          },
        });
      }
    }

    for (const ts of handbook.troubleshootingEntries) {
      if (
        ts.title.toLowerCase().includes(q) ||
        ts.symptoms.toLowerCase().includes(q) ||
        ts.likelyCause.toLowerCase().includes(q)
      ) {
        results.push({
          id: `ts-${ts.id}`,
          title: ts.title,
          subtitle: ts.symptoms,
          category: `Troubleshooting · ${ts.category}`,
          onSelect: () => {
            setTsQuery(q);
            navigateToSpecial("troubleshooting");
          },
        });
      }
    }

    return results.slice(0, 14);
  }, [handbook.modules, handbook.promptsLibrary, handbook.troubleshootingEntries, searchQuery]);

  const currentIndex = currentModule
    ? handbook.modules.findIndex((m) => m.id === currentModule.id)
    : -1;
  const prevModule = currentIndex > 0 ? handbook.modules[currentIndex - 1] : null;
  const nextModule =
    currentIndex >= 0 && currentIndex < handbook.modules.length - 1
      ? handbook.modules[currentIndex + 1]
      : null;

  const dayIndicatorMap: Record<number, string> = {
    1: "Day 1 · BUILD",
    2: "Day 2 · INTELLIGENCE",
    3: "Day 3 · DEPLOY",
    4: "Day 4 · SCALE",
  };

  const sidebarGroups: { id: ModuleGroup; label: string }[] = [
    { id: "getting-started", label: "Getting Started" },
    { id: "setup", label: "Prerequisites & Setup" },
    { id: "day-1", label: "Day 1 — BUILD (Expert Assistant)" },
    { id: "upcoming", label: "Day 2 · Day 3 · Day 4" },
  ];

  const themeVars = isDark
    ? ({
        "--z2h-bg": "#0b1120",
        "--z2h-card": "#111827",
        "--z2h-muted": "#1e293b",
        "--z2h-fg": "#f1f5f9",
        "--z2h-fg-muted": "#94a3b8",
        "--z2h-border": "#1e293b",
      } as React.CSSProperties)
    : ({
        "--z2h-bg": "#f8fafc",
        "--z2h-card": "#ffffff",
        "--z2h-muted": "#f1f5f9",
        "--z2h-fg": "#0f172a",
        "--z2h-fg-muted": "#475569",
        "--z2h-border": "#e2e8f0",
      } as React.CSSProperties);

  const filteredTroubleshooting = handbook.troubleshootingEntries.filter((item) => {
    const matchesCategory = tsCategory === "All" || item.category === tsCategory;
    const q = tsQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.symptoms.toLowerCase().includes(q) ||
      item.likelyCause.toLowerCase().includes(q) ||
      item.steps.some((s) => s.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const filteredPrompts = handbook.promptsLibrary.filter((p) => {
    const q = promptQuery.trim().toLowerCase();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.whenToUse.toLowerCase().includes(q) ||
      p.prompt.toLowerCase().includes(q)
    );
  });

  function renderSidebarContent() {
    return (
      <div className="flex flex-col gap-5 pb-10">
        {/* Progress Tracker Widget */}
        <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--z2h-fg)]">Workshop Progress</span>
            <span className="font-mono font-bold text-[#1a73e8]">{overallPercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--z2h-muted)] overflow-hidden">
            <div
              className="h-full bg-[#1a73e8] transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--z2h-fg-muted)]">
            {completedStepsCount} of {totalSteps} checkpoints completed
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => navigateToModule(resumeSlug)}
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#1a73e8] text-white text-[11px] font-semibold hover:bg-[#1558b0] transition-colors cursor-pointer"
            >
              Resume
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--z2h-border)] text-[11px] font-medium text-[var(--z2h-fg-muted)] hover:bg-[var(--z2h-muted)] cursor-pointer"
              >
                Reset
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetProgress}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                Confirm?
              </button>
            )}
          </div>
        </div>

        {/* Grouped Module Navigation */}
        {sidebarGroups.map((group) => {
          const mods = handbook.modules.filter((m) => m.group === group.id);
          return (
            <div key={group.id} className="space-y-1">
              <p className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-[var(--z2h-fg-muted)]">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {mods.map((mod) => {
                  const isActive = route.kind === "module" && route.slug === mod.slug;
                  const doneCount = mod.checklist.filter((c) => completedSet.has(c.id)).length;
                  const isComplete = mod.checklist.length > 0 && doneCount === mod.checklist.length;
                  return (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => navigateToModule(mod.slug)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#1a73e8]/12 text-[#1a73e8] font-bold"
                            : "text-[var(--z2h-fg-muted)] hover:bg-[var(--z2h-muted)] hover:text-[var(--z2h-fg)] font-medium"
                        }`}
                      >
                        <span className="truncate">{mod.navLabel}</span>
                        {isComplete ? (
                          <span
                            aria-label="Completed"
                            className="material-symbols-outlined text-[15px] text-emerald-500 shrink-0"
                          >
                            check_circle
                          </span>
                        ) : doneCount > 0 ? (
                          <span className="text-[10px] font-mono text-[#1a73e8] shrink-0">
                            {doneCount}/{mod.checklist.length}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {/* Support & Reference */}
        <div className="space-y-1">
          <p className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-[var(--z2h-fg-muted)]">
            Support &amp; Reference
          </p>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => navigateToSpecial("prompts-library")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs cursor-pointer ${
                  route.kind === "special" && route.view === "prompts-library"
                    ? "bg-[#1a73e8]/12 text-[#1a73e8] font-bold"
                    : "text-[var(--z2h-fg-muted)] hover:bg-[var(--z2h-muted)] hover:text-[var(--z2h-fg)] font-medium"
                }`}
              >
                <span>AI Prompt Library (17)</span>
                <span className="material-symbols-outlined text-[15px]">smart_toy</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateToSpecial("troubleshooting")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs cursor-pointer ${
                  route.kind === "special" && route.view === "troubleshooting"
                    ? "bg-[#1a73e8]/12 text-[#1a73e8] font-bold"
                    : "text-[var(--z2h-fg-muted)] hover:bg-[var(--z2h-muted)] hover:text-[var(--z2h-fg)] font-medium"
                }`}
              >
                <span>Troubleshooting Centre</span>
                <span className="material-symbols-outlined text-[15px]">build</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateToSpecial("resources")}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs cursor-pointer ${
                  route.kind === "special" && route.view === "resources"
                    ? "bg-[#1a73e8]/12 text-[#1a73e8] font-bold"
                    : "text-[var(--z2h-fg-muted)] hover:bg-[var(--z2h-muted)] hover:text-[var(--z2h-fg)] font-medium"
                }`}
              >
                <span>Resources &amp; Docs</span>
                <span className="material-symbols-outlined text-[15px]">menu_book</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div
      style={themeVars}
      className={`${isDark ? "dark" : ""} min-h-screen bg-[var(--z2h-bg)] text-[var(--z2h-fg)] flex flex-col transition-colors`}
    >
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-[var(--z2h-border)] bg-[var(--z2h-card)]">
        <div className="h-1 grid grid-cols-4">
          <div className="bg-[#4285F4]" />
          <div className="bg-[#EA4335]" />
          <div className="bg-[#FBBC05]" />
          <div className="bg-[#34A853]" />
        </div>

        <div className="max-w-[1440px] mx-auto h-14 px-3 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation sidebar"
              className="lg:hidden p-2 rounded-lg border border-[var(--z2h-border)] hover:bg-[var(--z2h-muted)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateToModule("welcome")}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <GdgLogo className="h-5 shrink-0" />
              <div className="hidden sm:flex items-center gap-2 min-w-0">
                <span className="font-bold text-sm truncate text-[var(--z2h-fg)]">
                  Zero to Hero
                </span>
                <span className="text-xs text-[var(--z2h-fg-muted)] truncate">
                  · Expert Assistant
                </span>
              </div>
            </button>

            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1a73e8]/10 text-[#1a73e8] text-[11px] font-bold shrink-0">
              {dayIndicatorMap[evaluation.activeDay] || "Day 1 · BUILD"}
            </span>
          </div>

          {/* Center/Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] text-xs text-[var(--z2h-fg-muted)] hover:border-[#1a73e8] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">search</span>
              <span className="hidden sm:inline">Search docs, errors, prompts…</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-[var(--z2h-muted)] text-[10px] font-mono">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] hover:bg-[var(--z2h-muted)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isDark ? "light_mode" : "dark_mode"}
              </span>
            </button>

            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Verified Participant · {overallPercent}%
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={loggingOut}
              className="h-9 px-3 rounded-xl border border-[var(--z2h-border)] text-xs font-semibold text-[var(--z2h-fg-muted)] hover:text-rose-600 hover:border-rose-300 transition-colors cursor-pointer"
            >
              {loggingOut ? "…" : "Lock"}
            </button>
          </div>
        </div>
      </header>

      {/* Announcement Banner */}
      {evaluation.announcementBanner ? (
        <div className="border-b border-[var(--z2h-border)] bg-[#1a73e8]/[0.07] px-4 py-2 text-center text-xs text-[var(--z2h-fg)]">
          <span className="font-semibold text-[#1a73e8]">Live Workshop Note: </span>
          {evaluation.announcementBanner}
        </div>
      ) : null}

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[var(--z2h-bg)] border-r border-[var(--z2h-border)] h-full overflow-y-auto p-4 z-10">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--z2h-border)]">
              <span className="font-bold text-sm">Workshop Handbook</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-[var(--z2h-muted)]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      {/* 3-COLUMN WORKSPACE */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)_240px] gap-6 px-4 sm:px-6 py-6">
        {/* LEFT SIDEBAR (Desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* MAIN DOCUMENTATION AREA */}
        <main className="min-w-0 space-y-8 pb-16">
          {/* MODULE VIEW */}
          {route.kind === "module" && currentModule ? (
            <>
              {/* Page Header */}
              <div className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1a73e8]/10 text-[#1a73e8] text-[11px] font-bold">
                    {currentModule.dayTag}
                  </span>
                  <StatusBadge badge={currentModule.implementationStatus} />
                  <span className="text-xs text-[var(--z2h-fg-muted)]">
                    · ~{currentModule.estimatedMinutes} min · {currentModule.difficulty}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--z2h-fg)]">
                    {currentModule.sectionNumber
                      ? `${currentModule.sectionNumber}. ${currentModule.title}`
                      : currentModule.title}
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-[var(--z2h-fg-muted)] leading-relaxed">
                    {currentModule.shortExplanation}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--z2h-border)] text-xs">
                  <div>
                    <span className="font-bold uppercase text-[10px] tracking-wider text-[var(--z2h-fg-muted)] block mb-1">
                      Prerequisites
                    </span>
                    <p className="text-[var(--z2h-fg)]">
                      {currentModule.prerequisites.join(" · ")}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold uppercase text-[10px] tracking-wider text-[var(--z2h-fg-muted)] block mb-1">
                      Workshop Ownership
                    </span>
                    <p className="text-[var(--z2h-fg)]">
                      Lead: {handbook.meta.day1Lead} · Co-Lead: {handbook.meta.day1CoLead} ({handbook.meta.technicalOwnership})
                    </p>
                  </div>
                </div>
              </div>

              {/* Module Sections */}
              {currentModule.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--z2h-border)] pb-3">
                    <h2 className="text-lg sm:text-xl font-bold text-[var(--z2h-fg)]">
                      {section.title}
                    </h2>
                    <StatusBadge badge={section.badge} />
                  </div>

                  {section.objective ? (
                    <div className="rounded-xl bg-[#1a73e8]/[0.06] border border-[#1a73e8]/20 px-4 py-2.5 text-xs sm:text-sm">
                      <span className="font-bold text-[#1a73e8]">Objective: </span>
                      <span>{section.objective}</span>
                    </div>
                  ) : null}

                  {section.callout ? (
                    <div
                      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm space-y-1 ${
                        section.callout.tone === "danger"
                          ? "border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                          : section.callout.tone === "warning"
                            ? "border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                            : "border-blue-500/30 bg-blue-500/10 text-blue-900 dark:text-blue-200"
                      }`}
                    >
                      <p className="font-bold">{section.callout.title}</p>
                      <p className="leading-relaxed">{section.callout.body}</p>
                    </div>
                  ) : null}

                  <div className="space-y-3 text-sm leading-relaxed text-[var(--z2h-fg)]">
                    {section.explanation.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  {section.bulletPoints && section.bulletPoints.length > 0 ? (
                    <ul className="space-y-2 text-sm text-[var(--z2h-fg)] bg-[var(--z2h-muted)]/50 rounded-xl p-4 border border-[var(--z2h-border)]">
                      {section.bulletPoints.map((bp, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="text-[#1a73e8] font-bold mt-0.5">•</span>
                          <span className="leading-relaxed">{bp}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {/* Architecture Diagram */}
                  {section.diagram ? (
                    <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] p-4 space-y-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[var(--z2h-fg-muted)]">
                        {section.diagram.caption}
                      </p>
                      {section.diagram.nodes ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {section.diagram.nodes.map((node, i) => {
                            const toneStyles = {
                              blue: "border-blue-500/40 bg-blue-500/5",
                              green: "border-emerald-500/40 bg-emerald-500/5",
                              yellow: "border-amber-500/40 bg-amber-500/5",
                              red: "border-rose-500/40 bg-rose-500/5",
                            };
                            return (
                              <div
                                key={i}
                                className={`rounded-xl border p-3.5 space-y-2 ${toneStyles[node.tone]}`}
                              >
                                <div>
                                  <h4 className="text-xs font-bold">{node.title}</h4>
                                  <p className="text-[11px] text-[var(--z2h-fg-muted)]">
                                    {node.subtitle}
                                  </p>
                                </div>
                                <ul className="space-y-1 text-[11px] text-[var(--z2h-fg)]">
                                  {node.items.map((item, j) => (
                                    <li key={j}>• {item}</li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                      {section.diagram.flowAscii ? (
                        <pre className="rounded-lg bg-[#0f172a] text-[#e2e8f0] p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                          {section.diagram.flowAscii}
                        </pre>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Platform Commands */}
                  {section.commands && section.commands.length > 0 ? (
                    <div className="space-y-3">
                      {section.commands.map((cmd, i) => (
                        <CommandBlockCard key={i} cmd={cmd} />
                      ))}
                    </div>
                  ) : null}

                  {/* Code Blocks */}
                  {section.codeBlocks && section.codeBlocks.length > 0 ? (
                    <div className="space-y-4">
                      {section.codeBlocks.map((snippet, i) => (
                        <CodeSnippetCard key={i} snippet={snippet} />
                      ))}
                    </div>
                  ) : null}

                  {/* Collections Grid */}
                  {section.collections && section.collections.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {section.collections.map((col) => (
                        <div
                          key={col.name}
                          className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-bold text-[#1a73e8]">
                              {col.name}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[var(--z2h-muted)] font-mono text-[10px]">
                              Owner: {col.ownerField}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--z2h-fg-muted)]">{col.purpose}</p>
                          <pre className="rounded-lg bg-[#0f172a] text-[#e2e8f0] p-3 text-[11px] font-mono overflow-x-auto">
                            {col.sampleDocument}
                          </pre>
                          <ul className="space-y-1 text-[11px] text-[var(--z2h-fg-muted)]">
                            {col.fieldNotes.map((fn, idx) => (
                              <li key={idx}>• {fn}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {/* Shared API Contract Table */}
                  {section.apiEndpoints && section.apiEndpoints.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-[var(--z2h-border)]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[var(--z2h-muted)] text-[11px] uppercase text-[var(--z2h-fg-muted)]">
                          <tr>
                            <th className="px-3 py-2.5">Method</th>
                            <th className="px-3 py-2.5">Endpoint</th>
                            <th className="px-3 py-2.5">Auth</th>
                            <th className="px-3 py-2.5">Purpose</th>
                            <th className="px-3 py-2.5">Codes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--z2h-border)]">
                          {section.apiEndpoints.map((ep, idx) => {
                            const methodColor =
                              ep.method === "GET"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : ep.method === "POST"
                                  ? "text-blue-600 dark:text-blue-400"
                                  : ep.method === "PATCH" || ep.method === "PUT"
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-rose-600 dark:text-rose-400";
                            return (
                              <tr key={idx} className="align-top">
                                <td className={`px-3 py-2.5 font-mono font-bold ${methodColor}`}>
                                  {ep.method}
                                </td>
                                <td className="px-3 py-2.5 font-mono font-semibold whitespace-nowrap">
                                  {ep.path}
                                </td>
                                <td className="px-3 py-2.5">
                                  {ep.authRequired ? "Cookie" : "Public"}
                                </td>
                                <td className="px-3 py-2.5 space-y-1">
                                  <p>{ep.summary}</p>
                                  {ep.requestBody ? (
                                    <p className="font-mono text-[10px] text-[var(--z2h-fg-muted)]">
                                      Body: {ep.requestBody}
                                    </p>
                                  ) : null}
                                </td>
                                <td className="px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                                  {ep.statusCodes}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : null}

                  {/* Testing Steps */}
                  {section.testingSteps && section.testingSteps.length > 0 ? (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">verified</span>
                        How to Test &amp; Verify
                      </h4>
                      <ul className="space-y-1.5 text-xs sm:text-sm">
                        {section.testingSteps.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* AI Prompt */}
                  {section.aiPrompt ? <AiPromptCard promptBlock={section.aiPrompt} /> : null}

                  {/* Inline Troubleshooting */}
                  {section.troubleshooting && section.troubleshooting.length > 0 ? (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--z2h-fg-muted)]">
                        Common Errors in This Step
                      </h4>
                      {section.troubleshooting.map((tip, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-xs space-y-1"
                        >
                          <p className="font-bold text-[var(--z2h-fg)]">Symptom: {tip.symptom}</p>
                          <p className="text-[var(--z2h-fg-muted)]">
                            <strong>Likely Cause:</strong> {tip.cause}
                          </p>
                          <p className="text-[var(--z2h-fg)]">
                            <strong>Fix:</strong> {tip.fix}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>
              ))}

              {/* Interactive Module Checklist */}
              <section
                id="module-checklist"
                className="scroll-mt-24 rounded-2xl border-2 border-[#1a73e8]/30 bg-[var(--z2h-card)] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold">Module Completion Checklist</h2>
                    <p className="text-xs text-[var(--z2h-fg-muted)]">
                      Saved locally in your browser so you can resume anytime.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#1a73e8]">
                    {currentModule.checklist.filter((c) => completedSet.has(c.id)).length}/
                    {currentModule.checklist.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {currentModule.checklist.map((item) => {
                    const checked = completedSet.has(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                          checked
                            ? "border-emerald-500/40 bg-emerald-500/5"
                            : "border-[var(--z2h-border)] hover:bg-[var(--z2h-muted)]/50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistItem(item.id, currentModule.slug)}
                          className="mt-0.5 h-4 w-4 accent-[#1a73e8] cursor-pointer"
                        />
                        <div className="text-xs sm:text-sm">
                          <span className={checked ? "line-through opacity-75 font-medium" : "font-medium"}>
                            {item.label}
                          </span>
                          {item.hint ? (
                            <p className="text-[11px] text-[var(--z2h-fg-muted)] mt-0.5">
                              {item.hint}
                            </p>
                          ) : null}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* Previous / Next Navigation */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                {prevModule ? (
                  <button
                    type="button"
                    onClick={() => navigateToModule(prevModule.slug)}
                    className="flex-1 text-left p-4 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] hover:border-[#1a73e8] transition-colors cursor-pointer"
                  >
                    <span className="text-[11px] text-[var(--z2h-fg-muted)] block">← Previous</span>
                    <span className="text-sm font-bold">{prevModule.navLabel}</span>
                  </button>
                ) : (
                  <div className="flex-1" />
                )}

                {nextModule ? (
                  <button
                    type="button"
                    onClick={() => navigateToModule(nextModule.slug)}
                    className="flex-1 text-right p-4 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] hover:border-[#1a73e8] transition-colors cursor-pointer"
                  >
                    <span className="text-[11px] text-[var(--z2h-fg-muted)] block">Next →</span>
                    <span className="text-sm font-bold">{nextModule.navLabel}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateToSpecial("troubleshooting")}
                    className="flex-1 text-right p-4 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] hover:border-[#1a73e8] transition-colors cursor-pointer"
                  >
                    <span className="text-[11px] text-[var(--z2h-fg-muted)] block">Support →</span>
                    <span className="text-sm font-bold">Open Troubleshooting Centre</span>
                  </button>
                )}
              </div>
            </>
          ) : null}

          {/* AI PROMPT LIBRARY VIEW */}
          {route.kind === "special" && route.view === "prompts-library" ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-6 space-y-4">
                <h1 className="text-2xl font-bold">AI Coding Mentor Prompt Library (17 Prompts)</h1>
                <p className="text-sm text-[var(--z2h-fg-muted)]">
                  Copyable mentor prompts engineered for ChatGPT, Claude, Gemini, and Cursor. Every prompt instructs the AI to teach concepts first and guide you one step at a time within our approved stack.
                </p>
                <input
                  type="search"
                  value={promptQuery}
                  onChange={(e) => setPromptQuery(e.target.value)}
                  placeholder="Filter prompts by topic (e.g. CORS, MongoDB, Auth, Git)..."
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] text-sm"
                />
              </div>
              <div className="space-y-4">
                {filteredPrompts.map((p) => (
                  <AiPromptCard key={p.id} promptBlock={p} />
                ))}
              </div>
            </div>
          ) : null}

          {/* TROUBLESHOOTING CENTRE VIEW */}
          {route.kind === "special" && route.view === "troubleshooting" ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-6 space-y-4">
                <h1 className="text-2xl font-bold">Searchable Troubleshooting Centre</h1>
                <p className="text-sm text-[var(--z2h-fg-muted)]">
                  Search any error message, status code (401, 404, 422), or symptom to get the exact cause, step-by-step fix, and verification command.
                </p>
                <input
                  type="search"
                  value={tsQuery}
                  onChange={(e) => setTsQuery(e.target.value)}
                  placeholder="Search symptoms (e.g. CORS, Activate.ps1, 422, bad auth, EADDRINUSE)..."
                  className="w-full h-10 px-3.5 rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-bg)] text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {["All", "Environment", "Frontend", "Backend", "Database", "API & CORS", "Auth", "Git"].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTsCategory(cat)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          tsCategory === cat
                            ? "bg-[#1a73e8] text-white border-[#1a73e8]"
                            : "border-[var(--z2h-border)] bg-[var(--z2h-bg)] text-[var(--z2h-fg-muted)]"
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {filteredTroubleshooting.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold">{entry.title}</h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--z2h-muted)] text-[11px] font-semibold">
                        {entry.category}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300">
                      <strong>Symptoms:</strong> {entry.symptoms}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--z2h-fg-muted)]">
                      <strong>Likely Cause:</strong> {entry.likelyCause}
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm">
                      {entry.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0f172a] text-[#e2e8f0] px-3.5 py-2.5">
                      <code className="text-xs font-mono">{entry.verificationCommand}</code>
                      <CopyButton text={entry.verificationCommand} label="Copy Verify" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* RESOURCES VIEW */}
          {route.kind === "special" && route.view === "resources" ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-6 space-y-2">
                <h1 className="text-2xl font-bold">Official Documentation &amp; Resources</h1>
                <p className="text-sm text-[var(--z2h-fg-muted)]">
                  Verified reference links for every technology in the Expert Assistant stack.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {handbook.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-5 hover:border-[#1a73e8] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a73e8]">
                        {res.category} · {res.tag}
                      </span>
                      <h2 className="text-base font-bold">{res.title}</h2>
                      <p className="text-xs text-[var(--z2h-fg-muted)]">{res.description}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#1a73e8]">Open Docs ↗</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </main>

        {/* RIGHT CONTEXTUAL NAVIGATION */}
        <aside className="hidden xl:block">
          <div className="sticky top-20 space-y-4">
            {currentModule ? (
              <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--z2h-fg-muted)]">
                  On This Page
                </p>
                <ul className="space-y-1.5 text-xs">
                  {currentModule.sections.map((sec) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className={`block py-1 pl-2.5 border-l-2 transition-colors ${
                          resolvedActiveSectionId === sec.id
                            ? "border-[#1a73e8] text-[#1a73e8] font-semibold"
                            : "border-transparent text-[var(--z2h-fg-muted)] hover:text-[var(--z2h-fg)]"
                        }`}
                      >
                        {sec.title}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href="#module-checklist"
                      className={`block py-1 pl-2.5 border-l-2 transition-colors ${
                        resolvedActiveSectionId === "module-checklist"
                          ? "border-[#1a73e8] text-[#1a73e8] font-semibold"
                          : "border-transparent text-[var(--z2h-fg-muted)] hover:text-[var(--z2h-fg)]"
                      }`}
                    >
                      Module Checklist
                    </a>
                  </li>
                </ul>
              </div>
            ) : null}

            <div className="rounded-xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] p-4 space-y-2 text-xs">
              <p className="font-bold">Need Help in the Lab?</p>
              <p className="text-[var(--z2h-fg-muted)] leading-relaxed">
                Check the Troubleshooting Centre first, or copy an AI Mentor Prompt and paste your exact terminal error.
              </p>
              <button
                type="button"
                onClick={() => navigateToSpecial("troubleshooting")}
                className="w-full mt-1 py-2 rounded-lg border border-[var(--z2h-border)] font-semibold hover:bg-[var(--z2h-muted)] cursor-pointer"
              >
                Search Errors
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* GLOBAL SEARCH MODAL */}
      {searchOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-[var(--z2h-border)] bg-[var(--z2h-card)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-[var(--z2h-border)] flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-[var(--z2h-fg-muted)]">
                search
              </span>
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sections, FastAPI, MongoDB, CORS, AI prompts..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="px-2 py-1 text-xs rounded border border-[var(--z2h-border)] cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-[var(--z2h-border)]">
              {!searchQuery.trim() ? (
                <p className="p-4 text-xs text-[var(--z2h-fg-muted)]">
                  Type to search across all 13 Day 1 modules, 17 AI prompts, and 14 troubleshooting guides.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="p-4 text-xs text-[var(--z2h-fg-muted)]">
                  No results found for &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={res.onSelect}
                    className="w-full text-left p-3.5 hover:bg-[var(--z2h-muted)] transition-colors cursor-pointer space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{res.title}</span>
                      <span className="text-[10px] font-semibold text-[#1a73e8] shrink-0">
                        {res.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--z2h-fg-muted)] line-clamp-1">
                      {res.subtitle}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
