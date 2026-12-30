import styles from "./BarraProgresso.module.css";

export function BarraProgresso({
  valor,
  ariaLabel,
  className,
}: {
  valor: number;
  ariaLabel?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(valor)));
  return (
    <span
      className={`${styles.bar} ${className ?? ""}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <span className={styles.fill} style={{ width: `${clamped}%` }} />
    </span>
  );
}
