"use client";

import styles from "./Filtros.module.css";

export interface FiltroItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function Filtros<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  items: FiltroItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      className={`${styles.wrap} ${className ?? ""}`}
      role="group"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            className={`${styles.btn} ${active ? styles.on : ""}`}
            onClick={() => onChange(item.id)}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className={styles.count}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
