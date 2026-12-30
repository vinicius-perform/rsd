"use client";

import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Pergunta.module.css";

export function Pergunta({
  titulo,
  aberta = false,
  children,
  className,
}: {
  titulo: string;
  aberta?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(aberta);
  const panelId = useId();

  return (
    <div className={`${styles.item} ${open ? styles.open : ""} ${className ?? ""}`}>
      <button
        type="button"
        className={styles.summary}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{titulo}</span>
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          className={styles.icon}
          aria-hidden="true"
        />
      </button>

      <div
        id={panelId}
        className={styles.collapse}
        aria-hidden={!open}
      >
        <div className={styles.collapseInner}>
          <div className={styles.body}>{children}</div>
        </div>
      </div>
    </div>
  );
}
