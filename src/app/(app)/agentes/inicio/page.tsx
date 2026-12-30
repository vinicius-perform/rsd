"use client";

import { ArrowRight } from "lucide-react";
import { Botao, Conversa, MarcaD, type MensagemConversa } from "@/components/ds";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./agentes-inicio.module.css";

function shortPreview(text: string, maxLen = 148): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    let acc = "";
    for (const s of sentences) {
      const candidate = acc ? `${acc} ${s.trim()}` : s.trim();
      if (candidate.length <= maxLen) {
        acc = candidate;
      } else {
        break;
      }
    }
    if (acc) return acc;
  }
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export default function AgentesInicioPage() {
  const { state } = usePlatform();
  const planosCount = state.studioProjects.length;
  const planosMeta =
    planosCount === 0
      ? ""
      : planosCount === 1
        ? " Você já tem 1 plano criado."
        : ` Você já tem ${planosCount} planos criados.`;

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Agentes</h1>
          <p>Escolha um, teste a conversa e adapte para o seu cliente.</p>
        </div>
      </header>

      <div className={styles.ags}>
        {AGENT_TEMPLATES.map((agent) => {
          const previewMsgs: MensagemConversa[] = agent.demoMessages
            .slice(0, 2)
            .map((m, idx) => ({
              id: `${agent.slug}-m-${idx}`,
              autor: m.sender,
              texto: shortPreview(m.text),
            }));

          return (
            <section key={agent.slug} className={styles.ag}>
              <Conversa
                mensagens={previewMsgs}
                compacta
                className={styles.chatBox}
              />

              <div className={styles.agb}>
                <h2>{agent.title}</h2>
                <p>{agent.subtitle}</p>
                <div className={styles.agActions}>
                  <Botao
                    variant="blk"
                    compact
                    href={`/agentes/${agent.slug}`}
                  >
                    Ver demonstração
                  </Botao>
                  <Botao
                    variant="link"
                    href={`/agentes/${agent.slug}/implementar`}
                  >
                    Implementar
                  </Botao>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className={styles.faixa}>
        <MarcaD variant="faixa" />
        <div className={styles.faixaText}>
          <h2>Já tem um cliente em vista?</h2>
          <p>
            O Adaptador monta o plano, a proposta e o contrato para o negócio
            dele.{planosMeta}
          </p>
        </div>
        <Botao
          variant="lime"
          href="/agentes/estudio"
          className={styles.faixaCta}
        >
          <span>Montar plano</span>
          <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
        </Botao>
      </section>
    </div>
  );
}
