"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import { CalendarIcon } from "@/components/ui/Icons";
import { CountdownConfig } from "@/types/pemira";

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function toTimeParts(remainingSeconds: number | null): TimeParts | null {
  if (remainingSeconds === null) return null;
  if (Number.isNaN(remainingSeconds) || remainingSeconds <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  return {
    days: Math.floor(remainingSeconds / 86400),
    hours: Math.floor((remainingSeconds % 86400) / 3600),
    minutes: Math.floor((remainingSeconds % 3600) / 60),
    seconds: remainingSeconds % 60,
    isExpired: false,
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

export function CountdownBanner({ config }: { config: CountdownConfig }) {
  const subscribe = useCallback((onStoreChange: () => void) => {
    const interval = setInterval(onStoreChange, 1000);
    return () => clearInterval(interval);
  }, []);

  const getSnapshot = useCallback(
    () =>
      Math.floor((new Date(config.targetIsoDate).getTime() - Date.now()) / 1000),
    [config.targetIsoDate]
  );

  const getServerSnapshot = useCallback(() => null, []);

  const remainingSeconds = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const timeLeft = toTimeParts(remainingSeconds);

  const boxes = [
    { label: "Hari", value: timeLeft ? padTwo(timeLeft.days) : "--" },
    { label: "Jam", value: timeLeft ? padTwo(timeLeft.hours) : "--" },
    { label: "Menit", value: timeLeft ? padTwo(timeLeft.minutes) : "--" },
    { label: "Detik", value: timeLeft ? padTwo(timeLeft.seconds) : "--" },
  ];

  return (
    <div
      aria-label="Hitung mundur pelaksanaan PEMIRA"
      className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md"
    >
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-300 uppercase">
        <CalendarIcon className="h-4 w-4" />
        <span>
          {config.sourceStatus === "api-synced"
            ? "Tersinkronisasi Backend"
            : "Hitung Mundur Resmi"}
        </span>
      </div>

      <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
        {config.targetLabel}
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
        {config.targetDescription}
      </p>

      <div className="mt-5 grid grid-cols-4 gap-2.5 sm:gap-3">
        {boxes.map((box) => (
          <div
            key={box.label}
            className="flex flex-col items-center justify-center rounded-xl border border-white/15 bg-navy-950/60 px-2 py-3 sm:py-4"
          >
            <span className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {box.value}
            </span>
            <span className="mt-1 text-[10px] font-semibold tracking-wider text-amber-300 uppercase sm:text-[11px]">
              {box.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
