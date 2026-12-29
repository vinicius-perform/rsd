"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  MessageCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./agenteDetalhe.module.css";

export default function AgenteDetalhePage() {
  const params = useParams<{ slug: string }>();
  const { notify } = usePlatform();
  const agent =
    AGENT_TEMPLATES.find((a) => a.slug === params.slug) ?? AGENT_TEMPLATES[0];

  const [visibleCount, setVisibleCount] = useState(agent.demoMessages.length);
  const [monthlyMessages, setMonthlyMessages] = useState(
    agent.defaultMonthlyMessages
  );
  const [setupPrice, setSetupPrice] = useState(agent.defaultSetup);
  const [monthlyPrice, setMonthlyPrice] = useState(agent.defaultMonthly);
  const [copiedClause, setCopiedClause] = useState(false);

  // Cálculo transparente: regra pós-1º/10/2026 (>1.000 respostas grátis cobradas por número)
  const billableMessages = Math.max(0, monthlyMessages - 1000);
  const estimatedWhatsappCost = Math.round(billableMessages * 0.16);
  const estimatedAiAndInfra = Math.round(65 + monthlyMessages * 0.025);
  const totalToolCost = estimatedWhatsappCost + estimatedAiAndInfra;
  const studentNetMonthly = monthlyPrice - estimatedAiAndInfra; // se WhatsApp for repassado na conta do cliente

  const replayDemo = () => {
    setVisibleCount(1);
    agent.demoMessages.forEach((_, idx) => {
      if (idx === 0) return;
      window.setTimeout(() => setVisibleCount(idx + 1), idx * 900);
    });
  };

  const copyClauses = () => {
    navigator.clipboard?.writeText(agent.contractClauses.join("\n\n"));
    setCopiedClause(true);
    notify("Cláusulas copiadas para o contrato!");
    window.setTimeout(() => setCopiedClause(false), 1800);
  };

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <Link
          href="/agentes"
          className="rsd-btn rsd-btn-ghost rsd-btn-sm"
          style={{ paddingLeft: 6 }}
        >
          <ArrowLeft size={15} />
          Voltar aos 3 Agentes
        </Link>
      </div>

      <section className={`rsd-card ${styles.hero}`}>
        <div style={{ maxWidth: "62ch" }}>
          <span className="rsd-badge rsd-badge-brand">{agent.badge}</span>
          <h1 className={styles.title}>{agent.title}</h1>
          <p style={{ color: "var(--rsd-tinta-2)", fontSize: "var(--rsd-fs-apoio)" }}>
            {agent.realCaseSummary}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link
            href={`/agentes/${agent.slug}/implementar`}
            className="rsd-btn rsd-btn-primary"
          >
            <Wrench size={16} />
            Implementar passo a passo
          </Link>
          <Link
            href={`/agentes/estudio?agente=${agent.slug}`}
            className="rsd-btn rsd-btn-outline"
            data-gesto="linha"
          >
            <Sparkles size={15} />
            Adaptar para cliente
            <span data-seta>
              <ArrowRight size={14} />
            </span>
          </Link>
        </div>
      </section>

      {agent.hasHealthLgpdWarning && agent.lgpdRuleText && (
        <div className={styles.lgpdBanner} role="alert">
          <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Cuidado obrigatório de LGPD (Dados sensíveis de saúde)</strong>
            <p style={{ marginTop: 4 }}>{agent.lgpdRuleText}</p>
          </div>
        </div>
      )}

      <div className={styles.grid}>
        {/* Demonstração Pronta para Mostrar ao Empresário */}
        <section className={`rsd-card ${styles.phoneCard}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div>
              <h2 style={{ fontSize: "1.06rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 7 }}>
                <MessageCircle size={17} color="var(--rsd-marca)" />
                Demonstração Pronta (WhatsApp)
              </h2>
              <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 2 }}>
                Mostre essa conversa ao empresário na reunião de 15 minutos.
              </p>
            </div>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={replayDemo}
            >
              {visibleCount < agent.demoMessages.length ? (
                <Play size={14} />
              ) : (
                <RotateCcw size={14} />
              )}
              Simular ao vivo
            </button>
          </div>

          <div className={styles.phone}>
            <div className={styles.phoneHead}>
              <div>
                <strong>{agent.demoClientName}</strong>
                <div style={{ fontSize: "0.7rem", opacity: 0.78 }}>
                  Assistente de IA · responde em ~20s
                </div>
              </div>
              <span className="rsd-badge rsd-badge-brand">Demo</span>
            </div>

            <div className={styles.chatBody}>
              {agent.demoMessages.slice(0, visibleCount).map((m, idx) => (
                <div
                  key={idx}
                  className={`${styles.bubble} ${
                    m.sender === "cliente" ? styles.bubbleClient : styles.bubbleAgent
                  }`}
                >
                  <div>{m.text}</div>
                  <span className={styles.time}>
                    {m.sender === "cliente" ? "Cliente" : "Agente"} · {m.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calculadora Transparente de Custos & Margem */}
        <section className={`rsd-card ${styles.calcCard}`}>
          <div>
            <h2 style={{ fontSize: "1.06rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Calculator size={17} color="var(--rsd-marca)" />
              Calculadora Transparente de Custos
            </h2>
            <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 2 }}>
              Já considera a regra do WhatsApp vigente desde 1º/10/2026 (cobrança
              após 1.000 mensagens gratuitas por mês).
            </p>
          </div>

          <div className={styles.sliderGroup}>
            <div className={styles.sliderHead}>
              <span>Volume estimado no WhatsApp</span>
              <span className="rsd-mono">{monthlyMessages.toLocaleString("pt-BR")} msgs/mês</span>
            </div>
            <input
              type="range"
              min={400}
              max={5000}
              step={100}
              value={monthlyMessages}
              onChange={(e) => setMonthlyMessages(Number(e.target.value))}
              className={styles.range}
            />
            <span style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
              1.000 grátis · {billableMessages.toLocaleString("pt-BR")} excedentes estimados
            </span>
          </div>

          <div className={styles.sliderGroup}>
            <div className={styles.sliderHead}>
              <span>Implantação cobrada</span>
              <span className="rsd-mono">R$ {setupPrice.toLocaleString("pt-BR")}</span>
            </div>
            <input
              type="range"
              min={500}
              max={3000}
              step={100}
              value={setupPrice}
              onChange={(e) => setSetupPrice(Number(e.target.value))}
              className={styles.range}
            />
          </div>

          <div className={styles.sliderGroup}>
            <div className={styles.sliderHead}>
              <span>Mensalidade cobrada</span>
              <span className="rsd-mono">R$ {monthlyPrice.toLocaleString("pt-BR")}/mês</span>
            </div>
            <input
              type="range"
              min={250}
              max={1200}
              step={50}
              value={monthlyPrice}
              onChange={(e) => setMonthlyPrice(Number(e.target.value))}
              className={styles.range}
            />
          </div>

          <div className={styles.summaryGrid}>
            <div className={styles.statBox}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                Excedente WhatsApp (conta cliente)
              </div>
              <strong className="rsd-mono" style={{ fontSize: "1.05rem" }}>
                ~R$ {estimatedWhatsappCost}/mês
              </strong>
            </div>
            <div className={styles.statBox}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                IA + Orquestrador (estimado)
              </div>
              <strong className="rsd-mono" style={{ fontSize: "1.05rem" }}>
                ~R$ {estimatedAiAndInfra}/mês
              </strong>
            </div>
            <div className={styles.statBox}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                Custo total ferramentas
              </div>
              <strong className="rsd-mono" style={{ fontSize: "1.05rem" }}>
                ~R$ {totalToolCost}/mês
              </strong>
            </div>
            <div className={`${styles.statBox} ${styles.statBoxBrand}`}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-marca-texto)" }}>
                Sobra mensal estimada*
              </div>
              <strong className="rsd-mono" style={{ fontSize: "1.05rem", color: "var(--rsd-marca-texto)" }}>
                R$ {Math.max(0, studentNetMonthly)}/mês
              </strong>
            </div>
          </div>

          <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
            *Simulação ilustrativa considerando repasse do excedente WhatsApp na
            conta do cliente, sem impostos. Sempre informe o custo total antes de
            fechar.
          </p>
        </section>
      </div>

      {/* Cláusulas Base de Contrato */}
      <section className={`rsd-card ${styles.clauseCard}`}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>
              Cláusulas essenciais para o contrato deste agente
            </h2>
            <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
              Incluídas automaticamente ao gerar proposta para este nicho. (Sempre
              revise com um advogado antes de escalar.)
            </p>
          </div>
          <button
            type="button"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
            onClick={copyClauses}
          >
            {copiedClause ? <Check size={14} /> : <Copy size={14} />}
            {copiedClause ? "Copiado" : "Copiar cláusulas"}
          </button>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          {agent.contractClauses.map((c, idx) => (
            <div
              key={idx}
              style={{
                padding: "11px 14px",
                borderRadius: 12,
                background: "var(--rsd-canvas)",
                border: "1px solid var(--rsd-linha)",
                fontSize: "var(--rsd-fs-meta)",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
