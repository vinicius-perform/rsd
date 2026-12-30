"use client";

import { usePlatformToasts } from "@/lib/store/PlatformProvider";
import styles from "./ToastStack.module.css";

export function ToastStack() {
  const toasts = usePlatformToasts();
  if (toasts.length === 0) return null;

  return (
    <div className={styles.stack} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${styles.toast} ${t.tone === "warn" ? styles.warn : ""}`}
        >
          <span className={styles.dot} aria-hidden="true" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
