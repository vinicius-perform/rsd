import { Botao } from "./Botao";
import { MarcaD } from "./MarcaD";
import styles from "./TelaVazia.module.css";

export function TelaVazia({
  titulo,
  descricao,
  acaoLabel,
  acaoHref,
  onAcao,
  mostrarMarca = true,
  className,
}: {
  titulo: string;
  descricao: string;
  acaoLabel?: string;
  acaoHref?: string;
  onAcao?: () => void;
  mostrarMarca?: boolean;
  className?: string;
}) {
  return (
    <div className={`${styles.vazio} ${className ?? ""}`}>
      {mostrarMarca && <MarcaD variant="vazio" />}
      <h3 className={styles.title}>{titulo}</h3>
      <p className={styles.desc}>{descricao}</p>
      {acaoLabel && acaoHref ? (
        <Botao variant="out" href={acaoHref} className={styles.btn}>
          {acaoLabel}
        </Botao>
      ) : acaoLabel && onAcao ? (
        <Botao variant="out" onClick={onAcao} className={styles.btn}>
          {acaoLabel}
        </Botao>
      ) : null}
    </div>
  );
}
