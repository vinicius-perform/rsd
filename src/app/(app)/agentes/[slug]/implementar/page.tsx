"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./implementar.module.css";

export default function ImplementarAgentePage() {
  const params = useParams<{ slug: string }>();
  const { state, toggleAgentStep } = usePlatform();
  const agent =
    AGENT_TEMPLATES.find((a) => a.slug === params.slug) ?? AGENT_TEMPLATES[0];

  const [provider, setProvider] = useState<"meta" | "evolution">("meta");
  const [toolTab, setToolTab] = useState<"obrigatorias" | "opcionais">(
    "obrigatorias"
  );

  const visibleSteps = useMemo(
    () =>
      agent.implementationSteps.filter(
        (s) => !s.provider || s.provider === "ambos" || s.provider === provider
      ),
    [agent, provider]
  );

  const completedIds = state.agentCompletedSteps[agent.slug] ?? [];
  const doneVisible = visibleSteps.filter((s) =>
    completedIds.includes(s.id)
  ).length;
  const gateSteps = visibleSteps.filter((s) => s.isPreDeliveryGate);
  const gateDone = gateSteps.filter((s) => completedIds.includes(s.id)).length;
  const preDeliveryApproved =
    gateSteps.length > 0 && gateDone === gateSteps.length;

  const tools =
    toolTab === "obrigatorias" ? agent.requiredTools : agent.optionalTools;

  return (
    <div>
      <div style={{ marginBottom: 10 }}>
        <Link
          href={`/agentes/${agent.slug}`}
          className="rsd-btn rsd-btn-ghost rsd-btn-sm"
          style={{ paddingLeft: 6 }}
        >
          <ArrowLeft size={15} />
          Voltar para {agent.title}
        </Link>
      </div>

      <header className={styles.head}>
        <div>
          <span className="rsd-badge rsd-badge-brand">Implementação guiada</span>
          <h1 className={styles.title} style={{ marginTop: 6 }}>
            Implementar: {agent.title}
          </h1>
        </div>

        <SegmentedTabs
          ariaLabel="Provedor WhatsApp"
          value={provider}
          onChange={setProvider}
          items={[
            { id: "meta", label: "WhatsApp Oficial (Meta)" },
            { id: "evolution", label: "Evolution API (Teste)" },
          ]}
        />
      </header>

      <div
        className={`${styles.gateBanner} ${
          preDeliveryApproved ? styles.gateReady : ""
        }`}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {preDeliveryApproved ? (
            <CheckCircle2 size={22} color="var(--rsd-marca)" />
          ) : (
            <ShieldCheck size={22} color="var(--rsd-atencao)" />
          )}
          <div>
            <strong>
              {preDeliveryApproved
                ? "Aprovação Pré-Entrega concluída — pronto para operar no cliente!"
                : `Checklist de Aprovação Pré-Entrega (${gateDone}/${gateSteps.length} obrigatórios)`}
            </strong>
            <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
              Regra de qualidade da turma: nunca vire a chave no cliente real sem
              passar nos testes de segurança marcados com barra âmbar.
            </p>
          </div>
        </div>
        <span className="rsd-badge rsd-badge-brand rsd-mono">
          {doneVisible}/{visibleSteps.length} passos feitos
        </span>
      </div>

      <div className={styles.layout}>
        <section className={`rsd-card ${styles.stepCard}`}>
          {visibleSteps.map((step) => {
            const done = completedIds.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                className={`${styles.stepRow} ${done ? styles.stepRowDone : ""} ${
                  step.isPreDeliveryGate ? styles.stepGate : ""
                }`}
                onClick={() => toggleAgentStep(agent.slug, step.id)}
              >
                <span className={`${styles.check} ${done ? styles.checkDone : ""}`}>
                  {done && <Check size={13} strokeWidth={3} />}
                </span>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 4 }}>
                    <span style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-tinta-3)" }}>
                      {step.phase}
                    </span>
                    {step.isPreDeliveryGate && (
                      <span className="rsd-badge rsd-badge-warn">
                        Obrigatório pré-entrega
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: "var(--rsd-fs-apoio)",
                      textDecoration: done ? "line-through" : "none",
                    }}
                  >
                    {step.title}
                  </div>
                  <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 3 }}>
                    {step.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        <aside className={`rsd-card ${styles.sideCard}`}>
          <div>
            <h2 style={{ fontSize: "1.02rem", fontWeight: 700, marginBottom: 10 }}>
              Ferramentas e custos transparentes
            </h2>
            <SegmentedTabs
              ariaLabel="Tipo de ferramenta"
              value={toolTab}
              onChange={setToolTab}
              items={[
                { id: "obrigatorias", label: "Obrigatórias", meta: agent.requiredTools.length },
                { id: "opcionais", label: "Opcionais", meta: agent.optionalTools.length },
              ]}
            />
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {tools.map((t) => (
              <div key={t.name} className={styles.toolRow}>
                <div style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)" }}>
                  {t.name}
                </div>
                <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 2 }}>
                  {t.role}
                </div>
                <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-marca-texto)", fontWeight: 600, marginTop: 4 }}>
                  {t.costHint}
                </div>
              </div>
            ))}
          </div>

          <Link
            href={`/agentes/estudio?agente=${agent.slug}`}
            className="rsd-btn rsd-btn-primary"
            style={{ width: "100%" }}
          >
            <Sparkles size={15} />
            Adaptar este agente no Estúdio
          </Link>
        </aside>
      </div>
    </div>
  );
}
