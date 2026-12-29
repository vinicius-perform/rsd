"use client";

import { useEffect, useState } from "react";
import styles from "./LiveClock.module.css";

function formatTime(timezone: string): { h: string; m: string; dateStr: string } {
  const now = new Date();
  let timeStr = "00:00";
  let dateStr = "";
  try {
    timeStr = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: timezone,
    }).format(now);
    const rawDate = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: timezone,
    }).format(now);
    dateStr = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);
  } catch {
    // fallback seguro
  }
  const [h = "00", m = "00"] = timeStr.split(":");
  return { h, m, dateStr };
}

export function LiveClock({
  timezone,
  onDateChange,
}: {
  timezone: string;
  onDateChange?: (dateStr: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [parts, setParts] = useState<{ h: string; m: string }>({
    h: "--",
    m: "--",
  });

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const next = formatTime(timezone);
      setParts({ h: next.h, m: next.m });
      if (next.dateStr) onDateChange?.(next.dateStr);
    };
    update();
    const timer = window.setInterval(update, 10000);
    return () => window.clearInterval(timer);
  }, [timezone, onDateChange]);

  const chars = [parts.h[0], parts.h[1], ":", parts.m[0], parts.m[1]];

  return (
    <time
      className={styles.clock}
      aria-label={mounted ? `Hora atual ${parts.h}:${parts.m}` : "Carregando hora"}
      suppressHydrationWarning
    >
      {chars.map((ch, idx) =>
        ch === ":" ? (
          <span key="colon" className={styles.colon}>
            :
          </span>
        ) : (
          <span key={idx} className={styles.slot}>
            <span key={`${idx}-${ch}`} className={styles.digit}>
              {ch}
            </span>
          </span>
        )
      )}
    </time>
  );
}
