"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Eye, Plus, ShieldCheck, X } from "lucide-react";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import type { AgentSlug, ProposalStatus } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./propostas.module.css";

const STATUS_LABEL: Record<ProposalStatus, string> = {
  rascunho: "Rascunho",
  enviada: "Enviada",
  aceita: "Aceita · Contrato fechado",
  recusada: "Não aprovada",
};

export default function PropostasPage() {
  const router = useRouter();
  const { state, createProposal } = usePlatform();
  const [tab, setTab] = useState<"todas" | "rascunho" | "enviada" | "decidida">(
    "todas"
  );
  const [showNew, setShowNew] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [agentSlug, setAgentSlug] = useState<AgentSlug>("clinicas-estetica");
  const [setupValue, setSetupValue] = useState(1400);
  const [monthlyValue, setMonthlyValue] = useState(400);
  const [whatsappEst, setWhatsappEst] = useState(85);
  const [includeLgpd, setIncludeLgpd] = useState(true);
  const [includeWhatsapp, setIncludeWhatsapp] = useState(true);

  const filtered = useMemo(() => {
    return state.proposals.filter((p) => {
      if (tab === "rascunho") return p.status === "rascunho";
      if (tab === "enviada") return p.status === "enviada";
      if (tab === "decidida") return p.status === "aceita" || p.status === "recusada";
      return true;
    });
  }, [state.proposals, tab]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    const prop = createProposal({
      companyName: companyName.trim(),
      contactName: contactName.trim() || "Responsável",
      agentSlug,
      setupValue,
      monthlyValue,
      estimatedWhatsappCost: whatsappEst,
      includesLgpdClause: includeLgpd,
      includesWhatsappClause: includeWhatsapp,
    });
    setShowNew(false);
    router.push(`/vender/propostas/${prop.id}`);
  };

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Propostas & Contratos</h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Envie propostas claras com link público rastreado, cláusula LGPD e
            transparência de custos do WhatsApp.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link href="/conta/uso" className="rsd-badge rsd-badge-brand">
            Restam {state.quotas.proposalsLimit - state.quotas.proposalsUsed} de {state.quotas.proposalsLimit} propostas
          </Link>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() => setShowNew(true)}
          >
            <Plus size={15} />
            Criar proposta
          </button>
        </div>
      </header>

      <div style={{ marginBottom: 18 }}>
        <SegmentedTabs
          ariaLabel="Filtrar propostas"
          value={tab}
          onChange={setTab}
          items={[
            { id: "todas", label: "Todas", meta: state.proposals.length },
            {
              id: "rascunho",
              label: "Rascunhos",
              meta: state.proposals.filter((p) => p.status === "rascunho").length,
            },
            {
              id: "enviada",
              label: "Enviadas",
              meta: state.proposals.filter((p) => p.status === "enviada").length,
            },
            {
              id: "decidida",
              label: "Decididas",
              meta: state.proposals.filter(
                (p) => p.status === "aceita" || p.status === "recusada"
              ).length,
            },
          ]}
        />
      </div>

      <div className={styles.list}>
        {filtered.map((prop) => (
          <article key={prop.id} className={`rsd-card ${styles.row}`} data-gesto="cartao">
            <div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
                <span className="rsd-badge rsd-badge-neutral rsd-mono">{prop.versionLabel}</span>
                <span
                  className={`rsd-badge ${
                    prop.status === "aceita" || prop.status === "enviada"
                      ? "rsd-badge-brand"
                      : "rsd-badge-neutral"
                  }`}
                >
                  {STATUS_LABEL[prop.status]}
                </span>
                {prop.views.length > 0 && (
                  <span className="rsd-badge rsd-badge-warn">
                    <Eye size={12} />
                    Cliente visualizou · {prop.views.length} abertura(s)
                  </span>
                )}
              </div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>{prop.companyName}</h2>
              <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                {prop.title} · Atualizada em {prop.updatedAtLabel}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <div style={{ textAlign: "right" }}>
                <div className="rsd-mono" style={{ fontWeight: 700, fontSize: "1rem" }}>
                  R$ {prop.setupValue.toLocaleString("pt-BR")}
                </div>
                <div className="rsd-mono" style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                  + R$ {prop.monthlyValue}/mês
                </div>
              </div>

              <Link
                href={`/vender/propostas/${prop.id}`}
                className="rsd-btn rsd-btn-primary rsd-btn-sm"
                data-gesto="linha"
              >
                Acompanhar
                <span data-seta>
                  <ArrowRight size={14} />
                </span>
              </Link>
            </div>
          </article>
        ))}
      </div>

      {showNew && (
        <div
          className={styles.modalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNew(false);
          }}
        >
          <form onSubmit={handleCreate} className={styles.modal}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <strong>Nova Proposta + Contrato Base</strong>
              <button type="button" onClick={() => setShowNew(false)}>
                <X size={19} />
              </button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <input
                type="text"
                required
                className="rsd-input"
                placeholder="Nome da empresa *"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <input
                type="text"
                className="rsd-input"
                placeholder="Nome do responsável"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <select
                className="rsd-select"
                value={agentSlug}
                onChange={(e) => {
                  const slug = e.target.value as AgentSlug;
                  setAgentSlug(slug);
                  const t = AGENT_TEMPLATES.find((a) => a.slug === slug);
                  if (t) {
                    setSetupValue(t.defaultSetup);
                    setMonthlyValue(t.defaultMonthly);
                    setIncludeLgpd(t.hasHealthLgpdWarning);
                  }
                }}
              >
                {AGENT_TEMPLATES.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.title}
                  </option>
                ))}
              </select>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <div>
                  <label style={{ fontSize: "0.72rem", color: "var(--rsd-tinta-3)" }}>Implantação R$</label>
                  <input
                    type="number"
                    className="rsd-input"
                    value={setupValue}
                    onChange={(e) => setSetupValue(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "0.72rem", color: "var(--rsd-tinta-3)" }}>Mensal R$</label>
                  <input
                    type="number"
                    className="rsd-input"
                    value={monthlyValue}
                    onChange={(e) => setMonthlyValue(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "0.72rem", color: "var(--rsd-tinta-3)" }}>Est. WhatsApp R$</label>
                  <input
                    type="number"
                    className="rsd-input"
                    value={whatsappEst}
                    onChange={(e) => setWhatsappEst(Number(e.target.value))}
                  />
                </div>
              </div>

              <label style={{ display: "flex", gap: 8, fontSize: "var(--rsd-fs-meta)", alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={includeLgpd}
                  onChange={(e) => setIncludeLgpd(e.target.checked)}
                />
                <ShieldCheck size={15} color="var(--rsd-marca)" />
                Incluir cláusula LGPD (somente agendamento, sem orientação médica)
              </label>

              <label style={{ display: "flex", gap: 8, fontSize: "var(--rsd-fs-meta)", alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={includeWhatsapp}
                  onChange={(e) => setIncludeWhatsapp(e.target.checked)}
                />
                Incluir cláusula transparente de repasse WhatsApp (&gt;1.000 msgs/mês)
              </label>

              <button type="submit" className="rsd-btn rsd-btn-brand">
                Gerar proposta rastreada
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
