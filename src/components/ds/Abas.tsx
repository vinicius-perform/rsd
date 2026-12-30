"use client";

import Link from "next/link";
import styles from "./Abas.module.css";

export interface AbaItem<T extends string> {
  id: T;
  label: string;
  href?: string;
}

export function Abas<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  items: AbaItem<T>[];
  value: T;
  onChange?: (id: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      className={`${styles.tabs} ${className ?? ""}`}
      role={onChange ? "tablist" : "navigation"}
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const active = item.id === value;
        if (item.href) {
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`${styles.tab} ${active ? styles.active : ""}`}
            >
              {item.label}
            </Link>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${styles.tab} ${active ? styles.active : ""}`}
            onClick={() => onChange?.(item.id)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
