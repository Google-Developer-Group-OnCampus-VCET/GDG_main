import type { Metadata } from "next";
import { GdgLogo } from "@/components/gdg-logo";
import { ChallengeDeadlineTimer } from "@/components/challenge-deadline-timer";
import { CHALLENGE_CONTENT, CHALLENGE_PORTAL_URL } from "@/content/challenge";

export const metadata: Metadata = {
  title: "Mini Hackathon – AI Voice Agent",
  description:
    "Build an AI-powered Voice Agent that interacts naturally, completes real tasks like appointment booking, and stays fast, reliable, and cost-effective. Team size 1–4, cash prizes & paid internship interviews.",
};

export default function ChallengePage() {
  const isPortalLive = Boolean(CHALLENGE_PORTAL_URL.trim());

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Google 4-color top accent strip */}
      <div className="grid h-1.5 grid-cols-4">
        <div className="bg-[#4285F4]" />
        <div className="bg-[#EA4335]" />
        <div className="bg-[#FBBC05]" />
        <div className="bg-[#34A853]" />
      </div>

      {/* Hero Section */}
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-(--container-max) px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-fixed/40 px-3.5 py-1 text-xs font-semibold text-on-primary-fixed-variant">
                <span className="material-symbols-outlined text-[16px]">
                  graphic_eq
                </span>
                {CHALLENGE_CONTENT.badge}
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
                {CHALLENGE_CONTENT.title}
              </h1>

              <p className="text-base leading-relaxed text-foreground-muted sm:text-lg">
                {CHALLENGE_CONTENT.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    groups
                  </span>
                  Team Size: {CHALLENGE_CONTENT.teamSizeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBBC05]/40 bg-[#fef7e0] px-3 py-1.5 text-xs font-semibold text-[#b06000]">
                  <span className="material-symbols-outlined text-[16px]">
                    emoji_events
                  </span>
                  {CHALLENGE_CONTENT.winnersLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34A853]/30 bg-[#e6f4ea] px-3 py-1.5 text-xs font-semibold text-[#137333]">
                  <span className="material-symbols-outlined text-[16px]">
                    work
                  </span>
                  {CHALLENGE_CONTENT.internshipLabel}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 lg:items-end">
              {/* Sponsor: Brought to you by Dimensity Labs */}
              <div className="flex w-full items-center justify-between gap-4 rounded-(--radius-md) border border-border bg-white px-4 py-3 lg:w-auto lg:justify-end">
                <div className="text-left lg:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                    Brought to you by
                  </p>
                  <p className="text-sm font-bold text-foreground">
                    Dimensity Labs
                  </p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/challenge-sponsor.png"
                  alt="Dimensity Labs"
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div className="flex w-full flex-col items-start gap-2 rounded-(--radius-md) border border-border bg-surface p-4 lg:w-auto lg:items-end">
                <div className="flex items-center gap-2">
                  <GdgLogo className="h-4" />
                  <span className="text-xs font-semibold text-foreground-muted">
                    on Campus · VCET
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground-muted">
                  {CHALLENGE_CONTENT.registrationNote}
                </p>
                <a
                  href="#portal-action"
                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  Jump to Registration / Submission
                  <span className="material-symbols-outlined text-[15px]">
                    arrow_downward
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Highlight Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {CHALLENGE_CONTENT.highlights.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3.5 rounded-(--radius-md) border border-border bg-surface p-4"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-(--radius-sm) text-white"
                  style={{ backgroundColor: item.accent }}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {item.icon}
                  </span>
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                    {item.label}
                  </p>
                  <p className="text-base font-bold text-foreground">
                    {item.value}
                  </p>
                  <p className="text-xs text-foreground-muted">
                    {item.subtext}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Section Navigation */}
          <nav
            aria-label="Challenge sections"
            className="mt-7 flex items-center gap-2 overflow-x-auto border-t border-border pt-4"
          >
            {[
              { href: "#problem-statement", label: "1. Problem Statement" },
              { href: "#capabilities", label: "2. Core Capabilities" },
              { href: "#architecture", label: "3. Architecture & Stack" },
              { href: "#deliverables", label: "4. Deliverables & Targets" },
              { href: "#judging-criteria", label: "5. Judging Criteria" },
              { href: "#test-scenarios", label: "6. Test Scenarios" },
              { href: "#portal-action", label: "7. Portal Link" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground-muted transition-colors hover:border-primary/40 hover:bg-primary-fixed/30 hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-(--container-max) space-y-12 px-5 pt-10 sm:px-8 lg:px-10">
        {/* 1. Problem Statement */}
        <section id="problem-statement" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#4285F4]/15 text-sm font-bold text-[#1a73e8]">
              1
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {CHALLENGE_CONTENT.problemStatement.code}
              </p>
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                {CHALLENGE_CONTENT.problemStatement.headline}
              </h2>
            </div>
          </div>

          <div className="rounded-(--radius-lg) border border-border bg-white p-6 sm:p-8 space-y-6">
            <div className="rounded-(--radius-md) border border-primary/25 bg-primary-fixed/25 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-on-primary-fixed-variant">
                <span className="material-symbols-outlined text-[20px]">
                  campaign
                </span>
                Problem Statement
              </div>
              <p className="text-[15px] font-medium leading-relaxed text-foreground">
                {CHALLENGE_CONTENT.problemStatement.summary}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wide text-foreground-muted">
                Detailed Brief
              </h3>
              <p className="text-[15px] leading-relaxed text-foreground">
                {CHALLENGE_CONTENT.problemStatement.deepDive}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {CHALLENGE_CONTENT.problemStatement.principles.map((p, idx) => (
                <div
                  key={p.step}
                  className="rounded-(--radius-md) border border-border bg-surface p-4 space-y-1.5"
                >
                  <span className="inline-block rounded-full bg-primary-fixed px-2 py-0.5 text-[11px] font-bold text-on-primary-fixed-variant">
                    0{idx + 1} · {p.step}
                  </span>
                  <p className="text-xs leading-relaxed text-foreground-muted">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Core Capabilities */}
        <section id="capabilities" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#34A853]/15 text-sm font-bold text-[#006e2c]">
              2
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#006e2c]">
                Functional Scope
              </p>
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Required Agent Capabilities
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHALLENGE_CONTENT.capabilities.map((cap) => (
              <div
                key={cap.id}
                className="rounded-(--radius-md) border border-border bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-(--radius-sm) bg-surface-container text-primary">
                    <span className="material-symbols-outlined text-[20px]">
                      {cap.icon}
                    </span>
                  </span>
                  <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-foreground-muted">
                    {cap.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {cap.title}
                </h3>
                <p className="text-sm leading-relaxed text-foreground-muted">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Architecture & Suggested Stack */}
        <section id="architecture" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#FBBC05]/20 text-sm font-bold text-[#b06000]">
              3
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#b06000]">
                Technical Blueprint
              </p>
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Reference Architecture & Suggested Stack
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Modular Architecture */}
            <div className="rounded-(--radius-lg) border border-border bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    hub
                  </span>
                  Modular Voice Pipeline
                </h3>
                <span className="text-xs text-foreground-muted">
                  6 Core Layers
                </span>
              </div>
              <div className="divide-y divide-border">
                {CHALLENGE_CONTENT.architectureLayers.map((item) => (
                  <div key={item.layer} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-foreground">
                      {item.layer}
                    </p>
                    <p className="text-xs text-foreground-muted">
                      {item.responsibility}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-primary">
                      {item.examples}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggested Tech */}
            <div className="rounded-(--radius-lg) border border-border bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <span className="material-symbols-outlined text-[20px] text-[#34A853]">
                    layers
                  </span>
                  Suggested Technology Choices
                </h3>
                <span className="text-xs text-foreground-muted">
                  Platform-Agnostic
                </span>
              </div>
              <div className="divide-y divide-border">
                {CHALLENGE_CONTENT.suggestedTech.map((tech) => (
                  <div key={tech.area} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
                        {tech.area}
                      </span>
                      <span className="text-sm font-semibold text-foreground text-right">
                        {tech.options}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-foreground-muted">
                      {tech.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Deliverables & Performance Targets */}
        <section id="deliverables" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#1a73e8]/15 text-sm font-bold text-primary">
              4
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                What to Build & Measure
              </p>
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Expected Deliverables & Performance Targets
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Deliverables */}
            <div className="rounded-(--radius-lg) border border-border bg-white p-6 space-y-4 lg:col-span-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  inventory_2
                </span>
                Team Deliverables
              </h3>
              <ul className="space-y-2.5">
                {CHALLENGE_CONTENT.deliverables.map((del, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-foreground-muted"
                  >
                    <span className="material-symbols-outlined mt-0.5 text-[18px] text-[#34A853] shrink-0">
                      check_circle
                    </span>
                    <span className="leading-relaxed">{del}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Performance Targets */}
            <div className="rounded-(--radius-lg) border border-border bg-white p-6 space-y-4 lg:col-span-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                <span className="material-symbols-outlined text-[20px] text-[#EA4335]">
                  monitoring
                </span>
                Suggested Performance Targets
              </h3>
              <div className="divide-y divide-border">
                {CHALLENGE_CONTENT.performanceTargets.map((pt) => (
                  <div
                    key={pt.metric}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {pt.metric}
                      </p>
                      <p className="text-xs text-foreground-muted">{pt.note}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-surface-container px-3 py-1 font-mono text-xs font-bold text-foreground">
                      {pt.target}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Judging Criteria */}
        <section id="judging-criteria" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#EA4335]/15 text-sm font-bold text-[#b51b15]">
                5
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#b51b15]">
                  Evaluation Rubric
                </p>
                <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                  Judging Criteria (100%)
                </h2>
              </div>
            </div>
            <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-foreground-muted">
              Headline Metric: Cost per Successfully Resolved Call
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {CHALLENGE_CONTENT.judgingCriteria.map((criterion) => (
              <div
                key={criterion.id}
                className="rounded-(--radius-lg) border border-border bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: criterion.accentColor }}
                    >
                      {criterion.order}
                    </span>
                    <h3 className="text-base font-bold text-foreground">
                      {criterion.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-container px-2.5 py-1 text-xs font-bold text-foreground">
                    {criterion.weight}%
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${criterion.weight * 4}%`,
                      backgroundColor: criterion.accentColor,
                    }}
                  />
                </div>

                <p className="text-sm leading-relaxed text-foreground-muted">
                  {criterion.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Standard Test Scenarios & Innovation Track */}
        <section id="test-scenarios" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-(--radius-sm) bg-[#34A853]/15 text-sm font-bold text-[#006e2c]">
              6
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#006e2c]">
                Verification & Bonus
              </p>
              <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                Standard Test Scenarios & Innovation Track
              </h2>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-(--radius-lg) border border-border bg-white p-6 space-y-4 lg:col-span-7">
              <h3 className="text-base font-bold text-foreground">
                Scenarios Your Agent Should Handle
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {CHALLENGE_CONTENT.testScenarios.map((scenario, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-(--radius-sm) bg-surface p-3 text-xs text-foreground"
                  >
                    <span className="font-mono font-bold text-primary">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <span className="leading-relaxed text-foreground-muted">
                      {scenario}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-(--radius-lg) border border-[#FBBC05]/50 bg-[#fef7e0]/60 p-6 space-y-4 lg:col-span-5">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#b06000] border border-[#FBBC05]/40">
                  <span className="material-symbols-outlined text-[16px]">
                    auto_awesome
                  </span>
                  Grand Prize Differentiator
                </span>
                <h3 className="text-lg font-bold text-foreground">
                  {CHALLENGE_CONTENT.innovationTrack.title}
                </h3>
                <p className="text-sm leading-relaxed text-foreground-muted">
                  {CHALLENGE_CONTENT.innovationTrack.description}
                </p>
              </div>
              <p className="text-xs font-medium text-[#b06000]">
                Tip: Never silently overwrite production behavior — always
                require operator approval & keep rollback ready.
              </p>
            </div>
          </div>
        </section>

        {/* 7. Bottom Portal Action Button (Locked for now) */}
        <section id="portal-action" className="scroll-mt-24">
          <div className="overflow-hidden rounded-(--radius-lg) border border-border bg-white shadow-sm">
            <div className="grid h-1 grid-cols-4">
              <div className="bg-[#4285F4]" />
              <div className="bg-[#EA4335]" />
              <div className="bg-[#FBBC05]" />
              <div className="bg-[#34A853]" />
            </div>

            <div className="flex flex-col items-center justify-between gap-6 p-8 text-center lg:flex-row lg:text-left">
              <div className="space-y-1.5 max-w-lg">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground-muted">
                  <span
                    className={`material-symbols-outlined text-[16px] ${
                      isPortalLive ? "text-[#137333]" : "text-[#b06000]"
                    }`}
                  >
                    {isPortalLive ? "schedule" : "lock"}
                  </span>
                  {isPortalLive
                    ? "Submissions Open · Deadline: 4th December, 10:30 AM"
                    : CHALLENGE_CONTENT.registrationNote}
                </div>
                <h2 className="text-xl font-bold text-foreground sm:text-2xl">
                  {isPortalLive
                    ? "Ready to Submit Your Project?"
                    : "Hackathon Registration & Submission Portal"}
                </h2>
                <p className="text-sm text-foreground-muted">
                  {isPortalLive
                    ? "Submit your team details and project via the official form before 4th December, 10:30 AM."
                    : "The portal link is currently locked and will go live by EOD. Check back shortly to register your team (1–4 participants)!"}
                </p>
              </div>

              <div className="flex flex-col items-center gap-5 sm:flex-row lg:shrink-0">
                <ChallengeDeadlineTimer deadlineIso="2026-12-04T10:30:00+05:30" />

                {isPortalLive ? (
                  <a
                    href={CHALLENGE_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-(--radius-sm) bg-primary px-7 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      open_in_new
                    </span>
                    Submit Project
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex h-12 shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-(--radius-sm) border border-border bg-surface-container px-7 text-sm font-semibold text-foreground-muted"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      lock
                    </span>
                    Locked for now
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
