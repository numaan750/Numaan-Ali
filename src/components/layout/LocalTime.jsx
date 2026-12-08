"use client";

import { useMemo, useSyncExternalStore } from "react";

/* A minute-precision clock shared by every subscriber. */
let now = 0;
let timer = 0;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = window.setInterval(() => {
      now = Date.now();
      listeners.forEach((notify) => notify());
    }, 15000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.clearInterval(timer);
      timer = 0;
    }
  };
}

const getSnapshot = () => now;
const getServerSnapshot = () => 0;

/** Live local time in the configured IANA time zone (rendered client-side only). */
export default function LocalTime({ label, timeZone, locale }) {
  const formatter = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone, timeZoneName: "short" });
    } catch {
      return null;
    }
  }, [locale, timeZone]);
  const timestamp = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!formatter) return null;
  return (
    <p className="inline-flex items-center gap-2.5">
      <span className="status-dot" aria-hidden="true" />
      <span>{label}</span>
      <time className="font-mono text-fg-2">{timestamp ? formatter.format(timestamp) : "—"}</time>
    </p>
  );
}
