import React from "react";
import styles from "./Card.module.css";

export function Card({
  variant = "surface",
  className,
  children,
}: {
  variant?: "surface" | "outlined";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`${styles.card} ${styles[variant]} ${className ?? ""}`}
    >
      {children}
    </section>
  );
}
