"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  FileSpreadsheet,
  MessageCircle,
  Send,
} from "lucide-react";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import type { DealActivity, DealStage } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./ficha.module.css";

const STAGE_STEPS: { id: DealStage; label: string }[] = [
  { id: "lista_escuta", label: "1. Lista / Escuta" },
  { id: "conversa_demo", label: "2. Conversa / Demo" },
  { id: "proposta_enviada", label: "3. Proposta enviada" },
  { id: "contrato_fechado", label: "4. Contrato fechado" },
];

export default function FichaDealPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    moveDealStage,
    closeDealStatus,
    addDealActivity,
    toggleDealActivityDone,
    createProposal,
  } = usePlatform();

  const deal =
    state.deals.find((d) => d.id === params.id) ?? state.deals[0];

  const [logTab, setLogTab] = useState<"nota" | "tarefa" | "conversa" | "roteiro">(
    "nota"
  );
  const [logText, setLogText] = useState("");

  if (!deal) return null;

  const activeStageIdx = STAGE_STEPS.findIndex((s) => s.id === deal.stage);
  const agent =
    AGENT_TEMPLATES.find((a) => a.slug === deal.agentSlug) ?? AGENT_TEMPLATES[0];

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logText.trim()) return;
    addDealActivity(deal.id, logTab as DealActivity["kind"], logText.trim());
    setLogText("");
  };

  const handleCreateProposal = () => {
    const prop = createProposal({
      dealId: deal.id,
      companyName: deal.companyName,
      contactName: deal.contactName,
      agentSlug: deal.agentSlug,
      setupValue: deal.setupValue,
      monthlyValue: deal.monthlyValue,
      estimatedWhatsappCost: 90,
      includesLgpdClause: agent.hasHealthLgpdWarning,
      includesWhatsappClause: true,
    });
    router.push(`/vender/propostas/${prop.id}`);
  };

  return (
    <div>
      <div style={{ marginBottom: 10 }}>
        <Link
          href="/vender/crm"
          className="rsd-btn rsd-btn-ghost rsd-btn-sm"
          style={{ paddingLeft: 6 }}
        >
          <ArrowLeft size={15} />
          Voltar ao CRM
        </Link>
      </div>

      <section className={`rsd-card ${styles.headCard}`}>
        <div className={styles.topRow}>
          <div>
            <span className="rsd-badge rsd-badge-brand">{deal.origin} · Entrou em {deal.enteredAt}</span>
            <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700, marginTop: 6 }}>
              {deal.companyName}
            </h1>
            <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)" }}>
              {deal.projectTitle} ·{" "}
              <strong className="rsd-mono">
                R$ {deal.setupValue.toLocaleString("pt-BR")} + R$ {deal.monthlyValue}/mês
              </strong>
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="rsd-btn rsd-btn-brand rsd-btn-sm"
              onClick={() => moveDealStage(deal.id, "contrato_fechado")}
            >
              <Check size={15} />
              Marcar como fechada
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-primary rsd-btn-sm"
              onClick={handleCreateProposal}
            >
              <FileSpreadsheet size={15} />
              Criar proposta
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={() => {
                closeDealStatus(deal.id, "perdida", "Sem retorno após follow-up");
                router.push("/vender/crm");
              }}
            >
              Marcar perdida
            </button>
          </div>
        </div>

        <div className={styles.chevrons} role="group" aria-label="Etapas da venda">
          {STAGE_STEPS.map((st, idx) => {
            const isCurrent = idx === activeStageIdx;
            const isPast = idx < activeStageIdx;
            return (
              <button
                key={st.id}
                type="button"
                className={`${styles.chevron} ${
                  isCurrent
                    ? styles.chevronActive
                    : isPast
                      ? styles.chevronPast
                      : ""
                }`}
                onClick={() => moveDealStage(deal.id, st.id)}
              >
                <div style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 700 }}>
                  {st.label}
                </div>
                <div style={{ fontSize: "0.7rem", opacity: isCurrent ? 0.9 : 0.7 }}>
                  {isCurrent ? "Etapa atual" : isPast ? "Concluída" : "Avançar"}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className={styles.grid}>
        <aside className={`rsd-card ${styles.sideCard}`}>
          <div>
            <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-tinta-3)" }}>
              CONTATO PRINCIPAL
            </div>
            <strong style={{ display: "block", marginTop: 4 }}>{deal.contactName}</strong>
            {deal.contactEmail && (
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
                {deal.contactEmail}
              </div>
            )}
            {deal.contactWhatsapp && (
              <a
                href={`https://wa.me/${deal.contactWhatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
                style={{ marginTop: 8, width: "100%" }}
              >
                <MessageCircle size={14} />
                Chamar no WhatsApp
              </a>
            )}
          </div>

          <div style={{ borderTop: "1px solid var(--rsd-linha)", paddingTop: 12 }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-tinta-3)" }}>
              AGENTE ESCOLHIDO
            </div>
            <strong style={{ display: "block", marginTop: 4, fontSize: "var(--rsd-fs-meta)" }}>
              {agent.title}
            </strong>
            <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
              <Link
                href={`/agentes/${agent.slug}`}
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
              >
                Abrir Demo & Custos
              </Link>
              <Link
                href={`/agentes/${agent.slug}/implementar`}
                className="rsd-btn rsd-btn-ghost rsd-btn-sm"
              >
                Checklist Pré-Entrega
              </Link>
            </div>
          </div>
        </aside>

        <div className={styles.mainCol}>
          <section className={`rsd-card ${styles.box}`}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: deal.isOverdue ? "var(--rsd-atencao)" : "var(--rsd-marca-texto)" }}>
              {deal.isOverdue ? "PRÓXIMA AÇÃO ATRASADA" : "PRÓXIMA AÇÃO"}
            </div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: 4 }}>
              {deal.nextActionTitle || "Definir próximo passo"}
            </h2>
          </section>

          <form onSubmit={handleSaveLog} className={`rsd-card ${styles.box}`}>
            <div style={{ marginBottom: 12 }}>
              <SegmentedTabs
                ariaLabel="O que registrar"
                value={logTab}
                onChange={setLogTab}
                items={[
                  { id: "nota", label: "Nota" },
                  { id: "tarefa", label: "Tarefa" },
                  { id: "conversa", label: "Conversa" },
                  { id: "roteiro", label: "Roteiro" },
                ]}
              />
            </div>

            <textarea
              className="rsd-textarea"
              placeholder={
                logTab === "tarefa"
                  ? "Descreva a tarefa com prazo..."
                  : "Registre anotações da conversa ou objeções do empresário..."
              }
              value={logText}
              onChange={(e) => setLogText(e.target.value)}
            />
            <div style={{ marginTop: 10 }}>
              <button type="submit" className="rsd-btn rsd-btn-primary rsd-btn-sm">
                <Send size={14} />
                Salvar registro
              </button>
            </div>
          </form>

          <section className={`rsd-card ${styles.box}`}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 12 }}>
              Histórico ({deal.activities.length})
            </h2>
            <div style={{ display: "grid", gap: 10 }}>
              {deal.activities.map((act) => (
                <div
                  key={act.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "var(--rsd-canvas)",
                    border: "1px solid var(--rsd-linha)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                    alignItems: "flex-start",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                      <span className="rsd-badge rsd-badge-neutral">{act.kind}</span>
                      <span style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                        {act.dateLabel}
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: "var(--rsd-fs-meta)",
                        textDecoration: act.completed ? "line-through" : "none",
                      }}
                    >
                      {act.content}
                    </p>
                  </div>
                  {act.kind === "tarefa" && (
                    <button
                      type="button"
                      className="rsd-btn rsd-btn-outline rsd-btn-sm"
                      onClick={() => toggleDealActivityDone(deal.id, act.id)}
                    >
                      <Check size={14} />
                      {act.completed ? "Feita" : "Concluir"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
