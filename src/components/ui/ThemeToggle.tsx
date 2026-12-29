"use client";

import { useId } from "react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const { state, toggleTheme } = usePlatform();
  const maskId = useId();
  const isDark = state.profile.theme === "escuro";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${styles.btn} ${isDark ? styles.isDark : styles.isLight}`}
      aria-label={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      title={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={styles.svg}
        aria-hidden="true"
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle cx="17" cy="7" r="6" fill="black" className={styles.maskCut} />
        </mask>
        <circle
          cx="12"
          cy="12"
          r="5"
          fill="currentColor"
          mask={`url(#${maskId})`}
          className={styles.core}
        />
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={styles.rays}
        >
          <line x1="12" y1="2" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="22" />
          <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
          <line x1="2" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
        </g>
      </svg>
    </button>
  );
}
