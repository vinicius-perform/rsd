import React from "react";
import { ShieldCheck } from "lucide-react";
import styles from "./Aviso.module.css";

export function Aviso({
  titulo,
  children,
  icon,
  tone = "neutral",
  className,
}: {
  titulo?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "neutral" | "erro";
  className?: string;
}) {
  return (
    <div
      className={`${styles.aviso} ${tone === "erro" ? styles.erro : ""} ${className ?? ""}`}
      role={tone === "erro" ? "alert" : "note"}
    >
      <span className={styles.icon} aria-hidden="true">
        {icon ?? <ShieldCheck size={20} strokeWidth={1.75} />}
      </span>
      <p className={styles.text}>
        {titulo && <strong className={styles.strong}>{titulo} </strong>}
        {children}
      </p>
    </div>
  );
}
