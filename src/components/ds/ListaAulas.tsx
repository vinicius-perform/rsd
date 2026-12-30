import Link from "next/link";
import { ArrowRight, Check, Play } from "lucide-react";
import { BarraProgresso } from "./BarraProgresso";
import { Botao } from "./Botao";
import { TelaVazia } from "./TelaVazia";
import styles from "./ListaAulas.module.css";

export interface AulaListaItem {
  id: string;
  numero: number;
  titulo: string;
  subtitulo?: string;
  href: string;
  concluida: boolean;
  atual?: boolean;
  ctaLabel?: string;
}

export function ListaAulas({
  items,
  variant = "compact",
  titulo,
  resumo,
  progressoPct,
  carregando = false,
  erro,
  vazioTitulo = "Nenhuma aula encontrada",
  vazioDescricao = "Tente ajustar a busca ou trocar o filtro.",
  vazioAcaoLabel,
  onVazioAcao,
  mostrarMarcaNoVazio = true,
  className,
}: {
  items: AulaListaItem[];
  variant?: "compact" | "surface";
  titulo?: string;
  resumo?: string;
  progressoPct?: number;
  carregando?: boolean;
  erro?: string | null;
  vazioTitulo?: string;
  vazioDescricao?: string;
  vazioAcaoLabel?: string;
  onVazioAcao?: () => void;
  mostrarMarcaNoVazio?: boolean;
  className?: string;
}) {
  if (carregando) {
    return (
      <section className={`${styles.wrap} ${className ?? ""}`} aria-busy="true">
        {titulo && <h3 className={styles.title}>{titulo}</h3>}
        <div className={styles.skeletonList}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className={styles.skeletonRow} />
          ))}
        </div>
      </section>
    );
  }

  if (erro) {
    return (
      <TelaVazia
        titulo="Não foi possível carregar as aulas"
        descricao={erro}
        mostrarMarca={mostrarMarcaNoVazio}
        acaoLabel={vazioAcaoLabel}
        onAcao={onVazioAcao}
      />
    );
  }

  return (
    <section className={`${styles.wrap} ${className ?? ""}`}>
      {titulo && <h3 className={styles.title}>{titulo}</h3>}
      {resumo && <p className={styles.summary}>{resumo}</p>}
      {progressoPct !== undefined && (
        <BarraProgresso valor={progressoPct} ariaLabel={resumo ?? titulo} />
      )}

      {items.length === 0 ? (
        <div className={styles.emptyWrap}>
          <TelaVazia
            titulo={vazioTitulo}
            descricao={vazioDescricao}
            acaoLabel={vazioAcaoLabel}
            onAcao={onVazioAcao}
            mostrarMarca={mostrarMarcaNoVazio}
          />
        </div>
      ) : (
        <ol
          className={
            variant === "surface" ? styles.surfaceList : styles.compactList
          }
        >
          {items.map((item) => {
            const isCurrent = Boolean(item.atual);
            const isDone = item.concluida;

            if (variant === "surface") {
              return (
                <li
                  key={item.id}
                  className={`${styles.surfaceRow} ${
                    isCurrent
                      ? styles.surfaceRowOn
                      : isDone
                        ? styles.surfaceRowOk
                        : ""
                  }`}
                >
                  <Link href={item.href} className={styles.surfaceLink}>
                    <span className={styles.badge} aria-hidden="true">
                      {isCurrent ? (
                        <Play size={13} fill="currentColor" strokeWidth={1.75} />
                      ) : isDone ? (
                        <Check size={14} strokeWidth={2.2} />
                      ) : (
                        item.numero
                      )}
                    </span>
                    <span className={styles.textCol}>
                      <span className={styles.itemTitle}>{item.titulo}</span>
                      {item.subtitulo && (
                        <span className={styles.itemSub}>{item.subtitulo}</span>
                      )}
                    </span>
                  </Link>

                  {isCurrent && item.ctaLabel && (
                    <Botao
                      variant="blk"
                      compact
                      href={item.href}
                      className={styles.rowCta}
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight size={17} strokeWidth={1.75} />
                    </Botao>
                  )}
                </li>
              );
            }

            return (
              <li
                key={item.id}
                className={`${styles.compactRow} ${
                  isCurrent
                    ? styles.compactRowOn
                    : isDone
                      ? styles.compactRowOk
                      : ""
                }`}
              >
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={styles.compactLink}
                >
                  <span className={styles.badge} aria-hidden="true">
                    {isCurrent ? (
                      <Play size={13} fill="currentColor" strokeWidth={1.75} />
                    ) : isDone ? (
                      <Check size={14} strokeWidth={2.2} />
                    ) : (
                      item.numero
                    )}
                  </span>
                  <span className={styles.itemTitle}>{item.titulo}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
