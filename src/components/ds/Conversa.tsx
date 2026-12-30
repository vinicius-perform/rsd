import styles from "./Conversa.module.css";

export interface MensagemConversa {
  id?: string;
  autor: "cliente" | "agente";
  texto: string;
  horario?: string;
}

export function Conversa({
  mensagens,
  compacta = false,
  carregando = false,
  className,
}: {
  mensagens: MensagemConversa[];
  compacta?: boolean;
  carregando?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`${styles.chat} ${compacta ? styles.compacta : ""} ${className ?? ""}`}
    >
      {mensagens.map((msg, idx) => (
        <div
          key={msg.id ?? `${msg.autor}-${idx}`}
          className={`${styles.bubble} ${
            msg.autor === "agente" ? styles.agente : styles.cliente
          }`}
        >
          <span className={styles.texto}>{msg.texto}</span>
          {msg.horario && <span className={styles.hora}>{msg.horario}</span>}
        </div>
      ))}
      {carregando && (
        <div className={`${styles.bubble} ${styles.cliente}`}>
          <span className={styles.typing}>Escrevendo resposta...</span>
        </div>
      )}
    </div>
  );
}
