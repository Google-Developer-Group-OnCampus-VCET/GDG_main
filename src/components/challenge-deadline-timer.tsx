"use client";

import { useEffect, useState } from "react";

interface ChallengeDeadlineTimerProps {
  deadlineIso: string;
}

interface TimeRemaining {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  expired: boolean;
}

function computeRemaining(deadlineMs: number): TimeRemaining {
  const diff = Math.max(0, deadlineMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    expired: diff <= 0,
  };
}

export function ChallengeDeadlineTimer({
  deadlineIso,
}: ChallengeDeadlineTimerProps) {
  const [remaining, setRemaining] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    const deadlineMs = new Date(deadlineIso).getTime();
    const update = () => setRemaining(computeRemaining(deadlineMs));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [deadlineIso]);

  const units = [
    { label: "Days", value: remaining?.days ?? "--", accent: "border-[#4285F4]/30" },
    { label: "Hrs", value: remaining?.hours ?? "--", accent: "border-[#EA4335]/30" },
    { label: "Mins", value: remaining?.minutes ?? "--", accent: "border-[#FBBC05]/40" },
    { label: "Secs", value: remaining?.seconds ?? "--", accent: "border-[#34A853]/30" },
  ];

  return (
    <div className="flex flex-col items-center gap-1.5 sm:items-start lg:items-center">
      <span className="text-[10px] font-bold uppercase tracking-wider text-foreground-muted">
        {remaining?.expired ? "Deadline Reached" : "Time Left to Submit"}
      </span>
      <div className="grid grid-cols-4 gap-2">
        {units.map((unit) => (
          <div
            key={unit.label}
            className={`flex min-w-[54px] flex-col items-center justify-center rounded-(--radius-sm) border ${unit.accent} bg-surface px-2.5 py-2`}
          >
            <span className="font-mono text-lg font-bold leading-none tabular-nums text-foreground sm:text-xl">
              {unit.value}
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-foreground-muted">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
