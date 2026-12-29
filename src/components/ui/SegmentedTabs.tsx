"use client";

import type React from "react";
import styles from "./SegmentedTabs.module.css";

export interface SegmentedTabItem<T extends string = string> {
  id: T;
  label: string;
  meta?: string | number;
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = "Abas",
}: {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
}) {
  const activeIndex = Math.max(
    0,
    items.findIndex((it) => it.id === value)
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={styles.track}
      style={
        {
          "--abas-total": items.length,
          "--aba-ativa": activeIndex,
        } as React.CSSProperties
      }
    >
      <span className={styles.pill} aria-hidden="true" />
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`${styles.tab} ${isActive ? styles.active : ""}`}
            onClick={() => onChange(item.id)}
          >
            <span>{item.label}</span>
            {item.meta !== undefined && (
              <span className={styles.meta}>{item.meta}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
