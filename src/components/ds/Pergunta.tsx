import React from "react";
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
  return (
    <details className={`${styles.details} ${className ?? ""}`} open={aberta}>
      <summary className={styles.summary}>
        <span>{titulo}</span>
        <ChevronDown size={18} strokeWidth={1.75} className={styles.icon} aria-hidden="true" />
      </summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
