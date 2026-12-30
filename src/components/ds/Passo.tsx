import React from "react";
import styles from "./Passo.module.css";

export function Passo({
  numero,
  titulo,
  descricao,
  meta,
  ativo = false,
  children,
  className,
}: {
  numero: number | string;
  titulo: string;
  descricao?: string;
  meta?: string;
  ativo?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`${styles.mod} ${ativo ? styles.on : ""} ${className ?? ""}`}
    >
      <div className={styles.num}>{numero}</div>
      <div className={styles.content}>
        <div className={styles.head}>
          <div className={styles.headText}>
            <h3 className={styles.title}>{titulo}</h3>
            {descricao && <p className={styles.desc}>{descricao}</p>}
          </div>
          {meta && <span className={styles.meta}>{meta}</span>}
        </div>
        {children && <div className={styles.body}>{children}</div>}
      </div>
    </section>
  );
}
