"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { AGENT_TEMPLATES, LOCKED_FUTURE_AGENT } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./agentes.module.css";

export default function AgentesPage() {
  const { state } = usePlatform();

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Os 3 Agentes Validados</h1>
          <p className={styles.sub}>
            Poucos agentes, muito testados e atualizados mensalmente com data
            visível. Escolha 1 para dominar e levar como demonstração no celular.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/agentes/estudio" className="rsd-btn rsd-btn-primary rsd-btn-sm">
            Adaptar para cliente
            <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <div className={styles.grid}>
        {AGENT_TEMPLATES.map((agent, idx) => {
          const doneSteps = state.agentCompletedSteps[agent.slug]?.length ?? 0;
          const totalSteps = agent.implementationSteps.length;

          return (
            <article
              key={agent.slug}
              className={`rsd-card ${styles.card}`}
              data-gesto="cartao"
              data-tour={idx === 0 ? "agente-0" : undefined}
            >
              <div className={styles.cardTop}>
                <span className="rsd-badge rsd-badge-brand">{agent.badge}</span>
                <span style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                  {agent.updatedAt}
                </span>
              </div>

              <div>
                <h2 className={styles.cardTitle}>{agent.title}</h2>
                <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 6 }}>
                  {agent.subtitle}
                </p>
              </div>

              {agent.hasHealthLgpdWarning && (
                <div
                  className="rsd-badge rsd-badge-warn"
                  style={{ width: "fit-content" }}
                  data-tour="agente-lgpd"
                >
                  <ShieldAlert size={13} />
                  LGPD Saúde: somente agendamento, sem orientação médica
                </div>
              )}

              <div className={styles.painBox}>
                <div className={styles.painLabel}>A dor que resolve</div>
                <p>{agent.painSolved}</p>
              </div>

              <div className={styles.caseBox}>
                <CheckCircle2 size={14} style={{ display: "inline", marginRight: 6, verticalAlign: "-2px" }} />
                {agent.realCaseMetric}
              </div>

              <div className={styles.priceRow}>
                <div>
                  <div className={styles.priceLabel}>Implantação sugerida</div>
                  <div className={styles.priceVal}>{agent.suggestedSetupRange}</div>
                </div>
                <div>
                  <div className={styles.priceLabel}>Mensalidade sugerida</div>
                  <div className={styles.priceVal}>{agent.suggestedMonthlyRange}</div>
                </div>
              </div>

              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                Checklist de implementação: <strong className="rsd-mono">{doneSteps}/{totalSteps}</strong> passos
              </div>

              <div className={styles.actions}>
                <Link
                  href={`/agentes/${agent.slug}`}
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                  style={{ flex: 1 }}
                  data-gesto="linha"
                >
                  Demo & Custos
                  <span data-seta>
                    <ArrowRight size={14} />
                  </span>
                </Link>
                <Link
                  href={`/agentes/${agent.slug}/implementar`}
                  className="rsd-btn rsd-btn-outline rsd-btn-sm"
                >
                  <Wrench size={14} />
                  Implementar
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <section className={styles.lockedCard} data-tour="agente-futuro">
        <div style={{ maxWidth: "68ch" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Lock size={15} color="var(--rsd-tinta-3)" />
            <span className="rsd-badge rsd-badge-neutral">
              {LOCKED_FUTURE_AGENT.status}
            </span>
          </div>
          <h3 style={{ fontSize: "1.02rem", fontWeight: 700 }}>
            {LOCKED_FUTURE_AGENT.title}
          </h3>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            {LOCKED_FUTURE_AGENT.whyLater}
          </p>
        </div>
        <span style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)", fontWeight: 600 }}>
          Liberado após o 1º cliente
        </span>
      </section>
    </div>
  );
}
