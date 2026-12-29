"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  FileSpreadsheet,
  Plus,
  Sparkles,
} from "lucide-react";
import { AGENT_TEMPLATES } from "@/lib/data/seed";
import type { AgentSlug, StudioProject } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { startSmartTransition } from "@/lib/viewTransition";
import styles from "./estudio.module.css";

function EstudioInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    state,
    createStudioProject,
    toggleStudioPending,
    toggleStudioPrompt,
    createProposal,
    notify,
  } = usePlatform();

  const initialAgent =
    (searchParams.get("agente") as AgentSlug | null) ?? "clinicas-estetica";

  const [mode, setMode] = useState<"ver" | "novo">(
    searchParams.get("agente") ? "novo" : "ver"
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    state.studioProjects[0]?.id ?? ""
  );

  // Campos de criação
  const [agentSlug, setAgentSlug] = useState<AgentSlug>(initialAgent);
  const [businessId, setBusinessId] = useState<string>(
    state.businesses[0]?.id ?? ""
  );
  const [customClientName, setCustomClientName] = useState("");
  const [stack, setStack] = useState<StudioProject["stack"]>("whatsapp-oficial");
  const [monthlyMsgs, setMonthlyMsgs] = useState(1400);
  const [painDesc, setPainDesc] = useState("");

  const activeProject =
    state.studioProjects.find((p) => p.id === selectedProjectId) ??
    state.studioProjects[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenBiz = state.businesses.find((b) => b.id === businessId);
    const clientName = customClientName.trim() || chosenBiz?.name || "Novo Cliente";
    const created = createStudioProject({
      agentSlug,
      clientName,
      businessId: customClientName.trim() ? undefined : chosenBiz?.id,
      stack,
      monthlyMessagesEst: monthlyMsgs,
      painDescription: painDesc || chosenBiz?.painNotes || "",
    });
    startSmartTransition(() => {
      setSelectedProjectId(created.id);
      setMode("ver");
      setCustomClientName("");
      setPainDesc("");
    });
  };

  const handleGenerateProposal = (proj: StudioProject) => {
    const template =
      AGENT_TEMPLATES.find((a) => a.slug === proj.agentSlug) ??
      AGENT_TEMPLATES[0];
    const extraMsgs = Math.max(0, proj.monthlyMessagesEst - 1000);
    const estWpp = Math.round(extraMsgs * 0.16);
    const prop = createProposal({
      companyName: proj.clientName,
      contactName:
        state.businesses.find((b) => b.id === proj.businessId)?.contactName ??
        "Responsável",
      agentSlug: proj.agentSlug,
      setupValue: template.defaultSetup,
      monthlyValue: template.defaultMonthly,
      estimatedWhatsappCost: estWpp,
      includesLgpdClause: template.hasHealthLgpdWarning,
      includesWhatsappClause: true,
    });
    router.push(`/proposta/${prop.publicToken}`);
  };

  return (
    <div>
      <header className={styles.header}>
        <div>
          <span className="rsd-badge rsd-badge-brand">Estúdio · Adaptador Rápido</span>
          <h1 className={styles.title} style={{ marginTop: 6 }}>
            Adapte um agente validado para um cliente real
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Gere plano de implantação, lista do que pedir ao cliente e prompts
            prontos em 1 minuto.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link href="/conta/uso" className="rsd-badge rsd-badge-neutral">
            Restam {Math.max(0, state.quotas.studioLimit - state.quotas.studioUsed)} de {state.quotas.studioLimit} planos no mês
          </Link>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() =>
              startSmartTransition(() => setMode(mode === "novo" ? "ver" : "novo"))
            }
          >
            <Plus size={15} />
            {mode === "novo" ? "Ver planos salvos" : "Novo plano"}
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={`rsd-card ${styles.sideCard}`}>
          <div style={{ fontWeight: 700, fontSize: "var(--rsd-fs-apoio)" }}>
            Seus planos ({state.studioProjects.length})
          </div>
          {state.studioProjects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              className={`${styles.projBtn} ${
                mode === "ver" && activeProject?.id === proj.id
                  ? styles.projBtnActive
                  : ""
              }`}
              onClick={() =>
                startSmartTransition(() => {
                  setSelectedProjectId(proj.id);
                  setMode("ver");
                })
              }
            >
              <div style={{ fontWeight: 700, fontSize: "var(--rsd-fs-meta)" }}>
                {proj.clientName}
              </div>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 2 }}>
                {proj.title}
              </div>
              <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--rsd-tinta-3)" }}>
                <span>{proj.createdAt}</span>
                <span className="rsd-badge rsd-badge-brand">
                  {proj.status === "proposta_enviada" ? "Proposta enviada" : "Plano pronto"}
                </span>
              </div>
            </button>
          ))}
        </aside>

        {mode === "novo" || !activeProject ? (
          <form onSubmit={handleCreate} className={`rsd-card ${styles.mainCard}`}>
            <div>
              <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                1. Escolha qual dos 3 agentes adaptar
              </h2>
              <div className={styles.stackGrid} style={{ marginTop: 10 }}>
                {AGENT_TEMPLATES.map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    className={`${styles.stackCard} ${
                      agentSlug === a.slug ? styles.stackCardActive : ""
                    }`}
                    onClick={() => setAgentSlug(a.slug)}
                  >
                    <strong style={{ fontSize: "var(--rsd-fs-meta)" }}>{a.title}</strong>
                    <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
                      {a.suggestedSetupRange}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGrid}>
              <div>
                <label style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)", display: "block", marginBottom: 6 }}>
                  2. Para qual negócio da sua Lista dos 20?
                </label>
                <select
                  className="rsd-select"
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                >
                  {state.businesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.neighborhood})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)", display: "block", marginBottom: 6 }}>
                  Ou digite outro nome de cliente (opcional)
                </label>
                <input
                  type="text"
                  className="rsd-input"
                  value={customClientName}
                  onChange={(e) => setCustomClientName(e.target.value)}
                  placeholder="Ex.: Clínica Sorriso Novo"
                />
              </div>

              <div>
                <label style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)", display: "block", marginBottom: 6 }}>
                  3. Onde construir / conectar
                </label>
                <div className={styles.stackGrid}>
                  {(
                    [
                      { id: "whatsapp-oficial", label: "WhatsApp Oficial (Meta)", sub: "Mais seguro para clínicas" },
                      { id: "evolution-n8n", label: "Evolution + n8n", sub: "Rápido para protótipo/demo" },
                      { id: "lovable-supabase", label: "Painel Lovable + Supabase", sub: "Com painel próprio para o cliente" },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={`${styles.stackCard} ${stack === st.id ? styles.stackCardActive : ""}`}
                      onClick={() => setStack(st.id)}
                    >
                      <strong style={{ fontSize: "var(--rsd-fs-meta)" }}>{st.label}</strong>
                      <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 3 }}>
                        {st.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)", display: "block", marginBottom: 6 }}>
                  Volume estimado de mensagens/mês: <span className="rsd-mono">{monthlyMsgs}</span>
                </label>
                <input
                  type="range"
                  min={500}
                  max={4000}
                  step={100}
                  value={monthlyMsgs}
                  onChange={(e) => setMonthlyMsgs(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "var(--rsd-marca)" }}
                />
              </div>

              <div>
                <label style={{ fontWeight: 600, fontSize: "var(--rsd-fs-meta)", display: "block", marginBottom: 6 }}>
                  Dor principal ou observação da conversa de escuta
                </label>
                <textarea
                  className="rsd-textarea"
                  value={painDesc}
                  onChange={(e) => setPainDesc(e.target.value)}
                  placeholder="Ex.: Recepcionista não consegue responder quem chama depois das 18h..."
                />
              </div>
            </div>

            <div>
              <button type="submit" className="rsd-btn rsd-btn-brand">
                <Sparkles size={16} />
                Gerar Plano Pronto
              </button>
            </div>
          </form>
        ) : (
          <section className={`rsd-card ${styles.mainCard}`}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
              <div>
                <span className="rsd-badge rsd-badge-brand">Plano pronto · {activeProject.stack}</span>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginTop: 6 }}>
                  {activeProject.title}
                </h2>
                <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                  Cliente: <strong>{activeProject.clientName}</strong> · Economia estimada:{" "}
                  <strong>{activeProject.estimatedMonthlyHoursSaved}h/mês</strong> (cenário estimado)
                </p>
              </div>

              <button
                type="button"
                className="rsd-btn rsd-btn-primary rsd-btn-sm"
                onClick={() => handleGenerateProposal(activeProject)}
                data-gesto="linha"
              >
                <FileSpreadsheet size={15} />
                Gerar Proposta + Contrato
                <span data-seta>
                  <ArrowRight size={14} />
                </span>
              </button>
            </div>

            {/* Pendências do cliente */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>
                  O que pedir ao cliente ({activeProject.pendingItems.filter((p) => p.done).length}/{activeProject.pendingItems.length})
                </h3>
                <button
                  type="button"
                  className="rsd-btn rsd-btn-outline rsd-btn-sm"
                  onClick={() => {
                    const msg = `Oi! Para deixar o agente da ${activeProject.clientName} 100% no padrão de vocês, pode me enviar:\n${activeProject.pendingItems
                      .filter((p) => !p.done)
                      .map((p, i) => `${i + 1}. ${p.label}`)
                      .join("\n")}`;
                    navigator.clipboard?.writeText(msg);
                    notify("Mensagem de pendências copiada para o WhatsApp!");
                  }}
                >
                  <Copy size={14} />
                  Copiar mensagem ao cliente
                </button>
              </div>

              <div style={{ display: "grid", gap: 8 }}>
                {activeProject.pendingItems.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => toggleStudioPending(activeProject.id, it.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 12,
                      border: "1px solid var(--rsd-linha)",
                      background: it.done ? "var(--rsd-marca-nevoa)" : "var(--rsd-canvas)",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--rsd-fs-meta)" }}>
                      <Check size={15} color={it.done ? "var(--rsd-marca)" : "var(--rsd-tinta-3)"} />
                      <span style={{ textDecoration: it.done ? "line-through" : "none" }}>{it.label}</span>
                    </span>
                    <span className="rsd-badge rsd-badge-neutral">
                      {it.timing === "adiantar" ? "Dá para adiantar" : "Pós-fechamento"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Etapas / Prompts copiáveis */}
            <div>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 10 }}>
                Etapas do plano (prompts copiáveis)
              </h3>
              <div style={{ display: "grid", gap: 10 }}>
                {activeProject.buildPrompts.map((bp) => (
                  <div key={bp.id} className={styles.promptBox}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <div>
                        <span className="rsd-badge rsd-badge-brand">{bp.phase}</span>
                        <strong style={{ marginLeft: 8, fontSize: "var(--rsd-fs-apoio)" }}>{bp.title}</strong>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="rsd-btn rsd-btn-outline rsd-btn-sm"
                          onClick={() => {
                            navigator.clipboard?.writeText(bp.prompt);
                            notify("Prompt copiado!");
                          }}
                        >
                          <Copy size={13} />
                          Copiar
                        </button>
                        <button
                          type="button"
                          className={`rsd-btn rsd-btn-sm ${bp.done ? "rsd-btn-brand" : "rsd-btn-outline"}`}
                          onClick={() => toggleStudioPrompt(activeProject.id, bp.id)}
                        >
                          <Check size={13} />
                          {bp.done ? "Feita" : "Marcar feita"}
                        </button>
                      </div>
                    </div>
                    <div className={styles.promptPre}>{bp.prompt}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Riscos mapeados */}
            <div>
              <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: 8 }}>
                Riscos e pontos de atenção
              </h3>
              <div style={{ display: "grid", gap: 6 }}>
                {activeProject.risks.map((r, i) => (
                  <div key={i} className="rsd-badge rsd-badge-warn" style={{ padding: "8px 12px", borderRadius: 12 }}>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default function EstudioPage() {
  return (
    <Suspense fallback={<div className="rsd-card" style={{ padding: 24 }}>Carregando Adaptador...</div>}>
      <EstudioInner />
    </Suspense>
  );
}
