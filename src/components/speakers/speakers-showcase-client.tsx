"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { SectionHeading } from "@/components/ui/section-heading";
import { ScrollReveal } from "@/components/speakers/scroll-reveal";
import type { GdgAccentColor, SpeakerProfile } from "@/content/speakers/data";

export interface SpeakerWithQr extends SpeakerProfile {
  qrSvg: string;
}

interface SpeakersShowcaseClientProps {
  meta: {
    eyebrow: string;
    title: string;
    description: string;
  };
  speakers: SpeakerWithQr[];
}

const ACCENT_MAP: Record<
  GdgAccentColor,
  {
    topBar: string;
    pill: string;
    ring: string;
    numberText: string;
    avatarBg: string;
  }
> = {
  blue: {
    topBar: "bg-primary",
    pill: "bg-primary-fixed text-on-primary-fixed-variant",
    ring: "border-primary/30",
    numberText: "text-primary",
    avatarBg: "bg-primary-fixed/60 text-on-primary-fixed-variant",
  },
  red: {
    topBar: "bg-tertiary-container",
    pill: "bg-tertiary-fixed text-tertiary",
    ring: "border-tertiary/30",
    numberText: "text-tertiary",
    avatarBg: "bg-tertiary-fixed/70 text-tertiary",
  },
  yellow: {
    topBar: "bg-google-yellow",
    pill: "bg-[#fef7e0] text-[#b06000]",
    ring: "border-[#fbbc04]/50",
    numberText: "text-[#b06000]",
    avatarBg: "bg-[#fef7e0] text-[#b06000]",
  },
  green: {
    topBar: "bg-secondary",
    pill: "bg-secondary-fixed/50 text-on-secondary-fixed",
    ring: "border-secondary/30",
    numberText: "text-secondary",
    avatarBg: "bg-secondary-fixed/40 text-on-secondary-fixed",
  },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function SpeakersShowcaseClient({
  meta,
  speakers,
}: SpeakersShowcaseClientProps) {
  const [activeId, setActiveId] = useState<string>(speakers[0]?.id ?? "");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);

  // Track scroll progress bar across the full single-page showcase
  useEffect(() => {
    function updateProgress() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    }
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  // Track which speaker section is currently in view for the sticky quick-jump bar
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 }
    );

    for (const speaker of speakers) {
      const el = document.getElementById(speaker.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [speakers]);

  // Keyboard navigation for Stage Spotlight Mode
  useEffect(() => {
    if (spotlightIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSpotlightIndex(null);
      if (e.key === "ArrowRight") {
        setSpotlightIndex((i) =>
          i === null ? null : (i + 1) % speakers.length
        );
      }
      if (e.key === "ArrowLeft") {
        setSpotlightIndex((i) =>
          i === null ? null : (i - 1 + speakers.length) % speakers.length
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spotlightIndex, speakers.length]);

  function scrollToSpeaker(id: string) {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copyProfileUrl(speaker: SpeakerWithQr) {
    try {
      await navigator.clipboard.writeText(speaker.profileUrl);
      setCopiedId(speaker.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  const spotlightSpeaker =
    spotlightIndex !== null ? speakers[spotlightIndex] ?? null : null;

  return (
    <div className="flex flex-col w-full bg-background">
      {/* Top Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="fixed top-16 lg:top-[72px] left-0 right-0 z-30 h-1 bg-surface-muted pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853] transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* HERO SECTION */}
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-(--container-max) px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
          <ScrollReveal variant="fade-up">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <SectionHeading
                  eyebrow={meta.eyebrow}
                  title={meta.title}
                  description={meta.description}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  variant="secondary"
                  onClick={() => setSpotlightIndex(0)}
                  className="gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">present_to_all</span>
                  <span>Stage Spotlight Mode</span>
                </Button>
                <Button
                  onClick={() => scrollToSpeaker(speakers[0]?.id || "speaker-01")}
                  className="gap-2"
                >
                  <span>Browse All 7</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                </Button>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delayMs={120}>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-4 flex items-center gap-3 bg-surface">
                <span className="material-symbols-outlined text-primary text-[24px]">
                  groups
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {speakers.length} Featured Speakers
                  </p>
                  <p className="text-xs text-foreground-muted">
                    One dedicated section per speaker
                  </p>
                </div>
              </Card>

              <Card className="p-4 flex items-center gap-3 bg-surface">
                <span className="material-symbols-outlined text-secondary text-[24px]">
                  qr_code_scanner
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">Instant QR Connect</p>
                  <p className="text-xs text-foreground-muted">
                    Point any phone camera to open profile
                  </p>
                </div>
              </Card>

              <Card className="p-4 flex items-center gap-3 bg-surface">
                <span className="material-symbols-outlined text-tertiary text-[24px]">
                  auto_awesome
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">Dev to Cloud Series</p>
                  <p className="text-xs text-foreground-muted">
                    GDG on Campus VCET · Zero to Hero
                  </p>
                </div>
              </Card>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* STICKY QUICK-JUMP NAVIGATION */}
      <nav
        aria-label="Jump to speaker"
        className="sticky top-16 lg:top-[72px] z-20 border-b border-border bg-white/95 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-(--container-max) px-5 sm:px-8 lg:px-10 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-medium uppercase tracking-wider text-foreground-muted mr-1 shrink-0">
            Speakers:
          </span>
          {speakers.map((speaker) => (
            <Chip
              key={speaker.id}
              selected={activeId === speaker.id}
              onClick={() => scrollToSpeaker(speaker.id)}
              className="shrink-0 h-8 px-3.5 text-xs"
            >
              {speaker.number} · {speaker.name}
            </Chip>
          ))}
        </div>
      </nav>

      {/* 7 SPEAKER SECTIONS (1 SECTION PER SPEAKER) */}
      {speakers.map((speaker, index) => {
        const accent = ACCENT_MAP[speaker.accent];
        const isEven = index % 2 === 1;
        const isPlaceholderPhoto = !speaker.photo;

        return (
          <section
            key={speaker.id}
            id={speaker.id}
            className={`scroll-mt-32 border-b border-border ${
              isEven ? "bg-surface" : "bg-white"
            }`}
          >
            <div className="mx-auto max-w-(--container-max) px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
              {/* Section Header Bar */}
              <ScrollReveal variant="fade-up" delayMs={0}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`text-sm font-bold font-mono tracking-wider ${accent.numberText}`}
                    >
                      SPEAKER {speaker.number} / 0{speakers.length}
                    </span>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${accent.pill}`}
                    >
                      {speaker.trackOrDay}
                    </span>
                  </div>

                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => setSpotlightIndex(index)}
                    className="h-9 px-3 text-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">fullscreen</span>
                    <span>Spotlight</span>
                  </Button>
                </div>
              </ScrollReveal>

              {/* Main 3-Part Speaker Showcase Card */}
              <Card
                className={`p-0 overflow-hidden bg-white shadow-xs transition-shadow duration-300 hover:shadow-md ${accent.ring}`}
              >
                <div className={`h-1.5 w-full ${accent.topBar}`} />

                <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_260px] gap-8 items-center">
                  {/* 1. SPEAKER PHOTO */}
                  <ScrollReveal variant="slide-left" delayMs={80}>
                    <div className="mx-auto w-full max-w-[260px] aspect-square rounded-(--radius-lg) border border-border bg-surface-muted overflow-hidden relative flex items-center justify-center">
                      {!isPlaceholderPhoto ? (
                        <Image
                          src={speaker.photo}
                          alt={speaker.name}
                          fill
                          sizes="260px"
                          className="object-cover"
                        />
                      ) : (
                        <div
                          className={`w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center ${accent.avatarBg}`}
                        >
                          <span className="material-symbols-outlined text-[48px] opacity-80">
                            person
                          </span>
                          <span className="text-2xl font-bold tracking-tight">
                            {getInitials(speaker.name)}
                          </span>
                          <span className="text-[11px] font-medium opacity-80">
                            Photo placeholder · #{speaker.number}
                          </span>
                        </div>
                      )}
                    </div>
                  </ScrollReveal>

                  {/* 2. LITTLE INFORMATION */}
                  <ScrollReveal variant="fade-up" delayMs={160}>
                    <div className="flex flex-col gap-4">
                      <div>
                        <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                          {speaker.name}
                        </h2>
                        <p className="mt-1 text-base font-medium text-primary">
                          {speaker.role}
                        </p>
                        <p className="text-sm text-foreground-muted">
                          {speaker.organization}
                        </p>
                      </div>

                      <div className="rounded-(--radius-sm) border border-border bg-surface p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                          Session Topic
                        </p>
                        <p className="mt-1 text-base font-medium text-foreground">
                          {speaker.sessionTitle}
                        </p>
                      </div>

                      <p className="text-[15px] leading-relaxed text-foreground-muted">
                        {speaker.bio}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {speaker.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <a
                          href={speaker.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-(--radius-sm) bg-primary px-4 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-(--focus-ring) focus-visible:outline-offset-2"
                        >
                          <span>LinkedIn</span>
                          <span className="material-symbols-outlined text-[16px]">
                            open_in_new
                          </span>
                        </a>
                        {speaker.profileUrl !== speaker.linkedinUrl ? (
                          <a
                            href={speaker.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-(--radius-sm) border border-border bg-white px-4 text-sm font-medium text-primary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-(--focus-ring) focus-visible:outline-offset-2"
                          >
                            <span>{speaker.profileLabel}</span>
                            <span className="material-symbols-outlined text-[16px]">
                              open_in_new
                            </span>
                          </a>
                        ) : null}
                        {speaker.githubUrl ? (
                          <a
                            href={speaker.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-(--radius-sm) border border-border bg-white px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-(--focus-ring) focus-visible:outline-offset-2"
                          >
                            <span>GitHub</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </ScrollReveal>

                  {/* 3. SCANNABLE PROFILE QR CODE */}
                  <ScrollReveal variant="scale-in" delayMs={240}>
                    <div className="mx-auto w-full max-w-[260px] rounded-(--radius-lg) border border-border bg-surface p-5 flex flex-col items-center text-center gap-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          qr_code_2
                        </span>
                        <span>Scan to Connect</span>
                      </div>

                      <div
                        className="w-44 h-44 rounded-(--radius-md) border border-border bg-white p-2.5 shadow-2xs flex items-center justify-center relative overflow-hidden [&>svg]:w-full [&>svg]:h-full"
                        aria-label={`QR code for ${speaker.name} (${speaker.profileLabel})`}
                      >
                        {speaker.qrImage ? (
                          <Image
                            src={speaker.qrImage}
                            alt={`QR code for ${speaker.name}`}
                            fill
                            sizes="176px"
                            className="object-contain p-2"
                          />
                        ) : (
                          <div
                            className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                            dangerouslySetInnerHTML={{ __html: speaker.qrSvg }}
                          />
                        )}
                      </div>

                      <div className="space-y-0.5 w-full">
                        <p className="text-xs font-semibold text-foreground">
                          {speaker.profileLabel}
                        </p>
                        <p className="text-[11px] text-foreground-muted truncate px-2">
                          {speaker.profileUrl}
                        </p>
                      </div>

                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => copyProfileUrl(speaker)}
                        className="w-full h-9 text-xs"
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          {copiedId === speaker.id ? "check" : "content_copy"}
                        </span>
                        <span>
                          {copiedId === speaker.id ? "Copied Link!" : "Copy Profile URL"}
                        </span>
                      </Button>
                    </div>
                  </ScrollReveal>
                </div>
              </Card>
            </div>
          </section>
        );
      })}

      {/* STAGE SPOTLIGHT MODAL */}
      {spotlightSpeaker ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Spotlight: ${spotlightSpeaker.name}`}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSpotlightIndex(null)}
        >
          <div
            className="w-full max-w-4xl rounded-(--radius-lg) border border-border bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`h-2 w-full ${ACCENT_MAP[spotlightSpeaker.accent].topBar}`} />

            <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-primary">
                  SPEAKER {spotlightSpeaker.number} / 0{speakers.length}
                </span>
                <span className="text-xs text-foreground-muted">
                  · {spotlightSpeaker.trackOrDay}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  className="h-9 px-3 text-xs"
                  onClick={() =>
                    setSpotlightIndex((i) =>
                      i === null ? 0 : (i - 1 + speakers.length) % speakers.length
                    )
                  }
                >
                  ← Prev
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  className="h-9 px-3 text-xs"
                  onClick={() =>
                    setSpotlightIndex((i) =>
                      i === null ? 0 : (i + 1) % speakers.length
                    )
                  }
                >
                  Next →
                </Button>
                <Button
                  variant="ghost"
                  size="md"
                  className="h-9 px-3 text-xs"
                  onClick={() => setSpotlightIndex(null)}
                >
                  Close (Esc)
                </Button>
              </div>
            </div>

            <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-[220px_1fr_240px] gap-6 items-center">
              <div className="mx-auto w-48 h-48 sm:w-52 sm:h-52 rounded-(--radius-lg) border border-border bg-surface-muted overflow-hidden relative flex items-center justify-center">
                {spotlightSpeaker.photo ? (
                  <Image
                    src={spotlightSpeaker.photo}
                    alt={spotlightSpeaker.name}
                    fill
                    sizes="208px"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className={`w-full h-full flex flex-col items-center justify-center gap-1 ${ACCENT_MAP[spotlightSpeaker.accent].avatarBg}`}
                  >
                    <span className="material-symbols-outlined text-[42px]">person</span>
                    <span className="text-xl font-bold">
                      {getInitials(spotlightSpeaker.name)}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                  {spotlightSpeaker.name}
                </h2>
                <p className="text-base font-medium text-primary">
                  {spotlightSpeaker.role} · {spotlightSpeaker.organization}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {spotlightSpeaker.sessionTitle}
                </p>
                <p className="text-sm text-foreground-muted leading-relaxed">
                  {spotlightSpeaker.bio}
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={spotlightSpeaker.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-(--radius-sm) bg-primary px-3.5 text-xs font-medium text-on-primary hover:bg-primary-hover"
                  >
                    <span>LinkedIn</span>
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                  </a>
                  {spotlightSpeaker.profileUrl !== spotlightSpeaker.linkedinUrl ? (
                    <a
                      href={spotlightSpeaker.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-(--radius-sm) border border-border bg-white px-3.5 text-xs font-medium text-primary hover:bg-surface-muted"
                    >
                      <span>{spotlightSpeaker.profileLabel}</span>
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="mx-auto w-56 rounded-(--radius-lg) border border-border bg-surface p-4 flex flex-col items-center text-center gap-2">
                <span className="text-xs font-bold text-primary">Scan Profile QR</span>
                <div className="w-44 h-44 rounded-(--radius-md) border border-border bg-white p-2 relative overflow-hidden flex items-center justify-center">
                  {spotlightSpeaker.qrImage ? (
                    <Image
                      src={spotlightSpeaker.qrImage}
                      alt={`QR code for ${spotlightSpeaker.name}`}
                      fill
                      sizes="176px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div
                      className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: spotlightSpeaker.qrSvg }}
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium text-foreground-muted">
                  {spotlightSpeaker.profileLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
