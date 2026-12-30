import React from "react";
import { ChevronDown } from "lucide-react";
import styles from "./Campo.module.css";

interface CampoBaseProps {
  label?: string;
  erro?: string;
  ajuda?: string;
  full?: boolean;
  className?: string;
  id?: string;
}

export function Campo({
  label,
  erro,
  ajuda,
  full = false,
  className,
  id,
  ...inputProps
}: CampoBaseProps & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label
      htmlFor={id}
      className={`${styles.label} ${full ? styles.full : ""} ${className ?? ""}`}
    >
      {label && <span className={styles.labelText}>{label}</span>}
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        className={`${styles.input} ${erro ? styles.erro : ""}`}
        {...inputProps}
      />
      {erro ? (
        <small className={styles.msgErro} role="alert">
          {erro}
        </small>
      ) : ajuda ? (
        <small className={styles.msgAjuda}>{ajuda}</small>
      ) : null}
    </label>
  );
}

export function CampoSelect({
  label,
  erro,
  ajuda,
  full = false,
  className,
  id,
  children,
  ...selectProps
}: CampoBaseProps &
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    children: React.ReactNode;
  }) {
  return (
    <label
      htmlFor={id}
      className={`${styles.label} ${full ? styles.full : ""} ${className ?? ""}`}
    >
      {label && <span className={styles.labelText}>{label}</span>}
      <span className={styles.selectWrap}>
        <select
          id={id}
          aria-invalid={erro ? true : undefined}
          className={`${styles.select} ${erro ? styles.erro : ""}`}
          {...selectProps}
        >
          {children}
        </select>
        <ChevronDown size={17} className={styles.selectChevron} aria-hidden="true" />
      </span>
      {erro ? (
        <small className={styles.msgErro} role="alert">
          {erro}
        </small>
      ) : ajuda ? (
        <small className={styles.msgAjuda}>{ajuda}</small>
      ) : null}
    </label>
  );
}

export function CampoTexto({
  label,
  erro,
  ajuda,
  full = false,
  className,
  id,
  ...textareaProps
}: CampoBaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label
      htmlFor={id}
      className={`${styles.label} ${full ? styles.full : ""} ${className ?? ""}`}
    >
      {label && <span className={styles.labelText}>{label}</span>}
      <textarea
        id={id}
        aria-invalid={erro ? true : undefined}
        className={`${styles.textarea} ${erro ? styles.erro : ""}`}
        {...textareaProps}
      />
      {erro ? (
        <small className={styles.msgErro} role="alert">
          {erro}
        </small>
      ) : ajuda ? (
        <small className={styles.msgAjuda}>{ajuda}</small>
      ) : null}
    </label>
  );
}
