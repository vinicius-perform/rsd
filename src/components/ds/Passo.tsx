import React from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Passo.module.css";

export function Passo({
  numero,
  titulo,
  descricao,
  meta,
  ativo = false,
  expandido,
  onToggle,
  children,
  className,
}: {
  numero: number | string;
  titulo: string;
  descricao?: string;
  meta?: string;
  ativo?: boolean;
  expandido?: boolean;
  onToggle?: () => void;
  children?: React.ReactNode;
  className?: string;
}) {
  const headInner = (
    <>
      <div className={styles.headText}>
        <h3 className={styles.title}>{titulo}</h3>
        {descricao && <p className={styles.desc}>{descricao}</p>}
      </div>
      <span className={styles.metaWrap}>
        {meta && <span className={styles.meta}>{meta}</span>}
        {onToggle && (
          <ChevronDown
            size={18}
            strokeWidth={1.75}
            className={`${styles.chevron} ${expandido ? styles.chevronOpen : ""}`}
            aria-hidden="true"
          />
        )}
      </span>
    </>
  );

  const isCollapsible = Boolean(onToggle);

  return (
    <section
      className={`${styles.mod} ${ativo ? styles.on : ""} ${className ?? ""}`}
    >
      <div className={styles.num}>{numero}</div>
      <div className={styles.content}>
        {onToggle ? (
          <button
            type="button"
            className={`${styles.head} ${styles.headBtn}`}
            aria-expanded={Boolean(expandido)}
            onClick={onToggle}
          >
            {headInner}
          </button>
        ) : (
          <div className={styles.head}>{headInner}</div>
        )}
        {children &&
          (isCollapsible ? (
            <div
              className={`${styles.bodyCollapse} ${
                expandido ? styles.bodyOpen : ""
              }`}
              aria-hidden={!expandido}
              inert={!expandido}
            >
              <div className={styles.bodyInner}>
                <div className={styles.body}>{children}</div>
              </div>
            </div>
          ) : (
            <div className={styles.body}>{children}</div>
          ))}
      </div>
    </section>
  );
}
