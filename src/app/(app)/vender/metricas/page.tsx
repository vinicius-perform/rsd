"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./metricas.module.css";

const SCENARIOS = [
  {
    name: "Conservador",
    contracts: "3 (1 a cada 2 meses)",
    setup: 1000,
    monthly: 400,
    avgNetPerMonth: 800,
  },
  {
    name: "Intermediário",
    contracts: "6 (1 por mês)",
    setup: 1500,
    monthly: 400,
    avgNetPerMonth: 2200,
  },
  {
    name: "Otimista",
    contracts: "6 (1 por mês)",
    setup: 3000,
    monthly: 500,
    avgNetPerMonth: 4050,
  },
];

export default function MetricasPage() {
  const { state } = usePlatform();
  const [period, setPeriod] = useState<"30d" | "90d" | "tudo">("30d");

  const openDeals = state.deals.filter((d) => !d.closedStatus);
  const overdueDeals = openDeals.filter((d) => d.isOverdue);
  const closedWon = openDeals.filter((d) => d.stage === "contrato_fechado");
  const lostDeals = state.deals.filter((d) => d.closedStatus === "perdida");

  const soldSetup = closedWon.reduce((s, d) => s + d.setupValue, 0);
  const pipelineSetup = openDeals
    .filter((d) => d.stage !== "contrato_fechado")
    .reduce((s, d) => s + d.setupValue, 0);
  const listenedCount = state.businesses.filter(
    (b) => b.status !== "nao_abordado"
  ).length;
  const sentProps = state.proposals.filter(
    (p) => p.status === "enviada" || p.status === "aceita"
  ).length;

  const funnelSteps = [
    { label: "Negócios na Lista dos 20", count: state.businesses.length, max: 20 },
    { label: "Conversas de escuta feitas", count: listenedCount, max: Math.max(1, state.businesses.length) },
    { label: "Oportunidades criadas no CRM", count: state.deals.length, max: Math.max(1, state.businesses.length) },
    { label: "Propostas enviadas", count: sentProps, max: Math.max(1, state.deals.length) },
    { label: "Contratos fechados", count: closedWon.length, max: Math.max(1, sentProps || 1) },
  ];

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Métricas & Cenários Reais</h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Números diretos para decidir sua próxima ação — sem gráficos
            enfeitados nem promessas irreais.
          </p>
        </div>

        <SegmentedTabs
          ariaLabel="Período das métricas"
          value={period}
          onChange={setPeriod}
          items={[
            { id: "30d", label: "30 dias" },
            { id: "90d", label: "90 dias" },
            { id: "tudo", label: "Tudo" },
          ]}
        />
      </header>

      <section className={`rsd-card-nevoa ${styles.actionAlert}`}>
        <div>
          <span style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
            ONDE AGIR AGORA
          </span>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: 2 }}>
            {overdueDeals.length > 0
              ? `Você tem ${overdueDeals.length} conversa(s) atrasada(s) no CRM.`
              : "Sem pendências atrasadas — complete sua conversa de escuta de hoje!"}
          </h2>
        </div>
        <Link
          href={overdueDeals.length > 0 ? "/vender/crm?filtro=atrasadas" : "/vender/lista-20"}
          className="rsd-btn rsd-btn-primary rsd-btn-sm"
          data-gesto="linha"
        >
          {overdueDeals.length > 0 ? "Ver atrasadas" : "Abrir Lista dos 20"}
          <span data-seta>
            <ArrowRight size={14} />
          </span>
        </Link>
      </section>

      <div className={styles.kpiGrid}>
        <div className={`rsd-card ${styles.kpiCard}`}>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
            Vendido ({period})
          </div>
          <div className={styles.kpiVal}>R$ {soldSetup.toLocaleString("pt-BR")}</div>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            {closedWon.length} contrato(s) fechado(s)
          </div>
        </div>
        <div className={`rsd-card ${styles.kpiCard}`}>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
            Em negociação agora
          </div>
          <div className={styles.kpiVal}>R$ {pipelineSetup.toLocaleString("pt-BR")}</div>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            em {openDeals.length} venda(s) aberta(s)
          </div>
        </div>
        <div className={`rsd-card ${styles.kpiCard}`}>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
            Reuniões realizadas
          </div>
          <div className={styles.kpiVal}>
            {state.meetings.filter((m) => m.status === "realizada" && m.kind !== "Simulação").length}
          </div>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            + {state.meetings.filter((m) => m.kind === "Simulação").length} simulação(ões)
          </div>
        </div>
        <div className={`rsd-card ${styles.kpiCard}`}>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
            Vendas perdidas
          </div>
          <div className={styles.kpiVal}>{lostDeals.length}</div>
          <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            Cada &ldquo;não&rdquo; vira aprendizado
          </div>
        </div>
      </div>

      <div className={styles.twoCol}>
        <section className="rsd-card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 10 }}>
            Atividade do funil (HTML/CSS puro)
          </h2>
          {funnelSteps.map((step) => {
            const pct = Math.min(100, Math.round((step.count / step.max) * 100));
            return (
              <div key={step.label} className={styles.funnelRow}>
                <span style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 500 }}>
                  {step.label}
                </span>
                <strong className="rsd-mono">{step.count}</strong>
                <div className={styles.funnelTrack}>
                  <div className={styles.funnelFill} style={{ width: `${Math.max(4, pct)}%` }} />
                </div>
              </div>
            );
          })}
        </section>

        <section className="rsd-card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 6 }}>
            Simulação honesta dos primeiros 6 meses
          </h2>
          <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginBottom: 12 }}>
            A meta inicial realista é construir renda extra ao lado do emprego; a
            mensalidade traz estabilidade depois.
          </p>

          <div style={{ overflowX: "auto" }}>
            <table className={styles.scenarioTable}>
              <thead>
                <tr>
                  <th>Cenário</th>
                  <th>Contratos</th>
                  <th>Implantação</th>
                  <th>Mensal</th>
                  <th>Sobra média/mês*</th>
                </tr>
              </thead>
              <tbody>
                {SCENARIOS.map((sc) => (
                  <tr key={sc.name}>
                    <td><strong>{sc.name}</strong></td>
                    <td>{sc.contracts}</td>
                    <td className="rsd-mono">R$ {sc.setup.toLocaleString("pt-BR")}</td>
                    <td className="rsd-mono">R$ {sc.monthly}</td>
                    <td className="rsd-mono" style={{ fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
                      R$ {sc.avgNetPerMonth.toLocaleString("pt-BR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p style={{ fontSize: "0.72rem", color: "var(--rsd-tinta-3)", marginTop: 12, display: "flex", gap: 6, alignItems: "flex-start" }}>
            <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              *Simulação ilustrativa (não é promessa nem garantia de resultado).
              Considera custo operacional de R$ 200/cliente/mês, sem cancelamento
              e sem impostos. Resultados variam conforme dedicação e fechamentos.
            </span>
          </p>
        </section>
      </div>
    </div>
  );
}
