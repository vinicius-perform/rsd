import styles from "./MarcaD.module.css";

export type MarcaDVariant = "hero" | "video" | "faixa" | "vazio";

/**
 * Marca gráfica oficial do "D" com canto cortado a 45° em Volt Lime.
 * Regra: usar no máximo uma vez por tela.
 */
export function MarcaD({
  variant = "hero",
  className,
}: {
  variant?: MarcaDVariant;
  className?: string;
}) {
  const isVazio = variant === "vazio";

  return (
    <svg
      className={`${styles.base} ${styles[variant]} ${className ?? ""}`}
      viewBox="0 0 88 100"
      aria-hidden="true"
    >
      <path
        className={isVazio ? styles.dVazio : variant === "video" ? styles.dVideo : styles.dHero}
        fillRule="evenodd"
        d="M0 0H50L88 38V60A40 40 0 0 1 48 100H0ZM22 22V78H48A18 18 0 0 0 66 60V47L41 22Z"
      />
      <path className={styles.tri} d="M58 0H88V30Z" />
    </svg>
  );
}
