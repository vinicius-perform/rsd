"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  X,
} from "lucide-react";
import type { AgentSlug, DealStage } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./crm.module.css";

const STAGES: { id: DealStage; num: number; label: string }[] = [
  { id: "lista_escuta", num: 1, label: "Lista / Escuta" },
  { id: "conversa_demo", num: 2, label: "Conversa / Demo" },
  { id: "proposta_enviada", num: 3, label: "Proposta enviada" },
  { id: "contrato_fechado", num: 4, label: "Contrato fechado" },
];

function CrmInner() {
  const searchParams = useSearchParams();
  const { state, addDeal, moveDealStage } = usePlatform();

  const initialFilter = searchParams.get("filtro") ?? "todas";
  const [actionFilter, setActionFilter] = useState(initialFilter);
  const [search, setSearch] = useState("");
  const [mobileStage, setMobileStage] = useState<DealStage>("lista_escuta");
  const [showClosed, setShowClosed] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  // Form nova oportunidade
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [agentSlug, setAgentSlug] = useState<AgentSlug>("clinicas-estetica");
  const [setupValue, setSetupValue] = useState(1200);
  const [monthlyValue, setMonthlyValue] = useState(400);

  const openDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.deals.filter((d) => {
      if (d.closedStatus) return false;
      if (actionFilter === "atrasadas" && !d.isOverdue) return false;
      if (actionFilter === "sem_acao" && d.nextActionTitle.trim().length > 0)
        return false;
      if (actionFilter === "aguardando" && d.stage !== "proposta_enviada")
        return false;
      if (q) {
        return (
          d.companyName.toLowerCase().includes(q) ||
          d.contactName.toLowerCase().includes(q) ||
          d.projectTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.deals, actionFilter, search]);

  const closedDeals = useMemo(
    () => state.deals.filter((d) => Boolean(d.closedStatus)),
    [state.deals]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    addDeal({
      companyName: companyName.trim(),
      contactName: contactName.trim() || "Responsável",
      agentSlug,
      projectTitle:
        agentSlug === "clinicas-estetica"
          ? "Agendamento Clínicas (LGPD)"
          : agentSlug === "sdr-anunciantes"
            ? "SDR para Anunciantes"
            : "Atendimento Delivery",
      setupValue,
      monthlyValue,
    });
    setCompanyName("");
    setContactName("");
    setShowNewModal(false);
  };

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>CRM da Primeira Venda</h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Acompanhe cada negócio do bairro até fechar seu primeiro contrato.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() => setShowNewModal(true)}
          >
            <Plus size={15} />
            Adicionar oportunidade
          </button>
        </div>
      </header>

      <div className={styles.toolbar} data-tour="crm-filtros">
        <div style={{ position: "relative", width: "min(300px, 100%)" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--rsd-tinta-3)",
            }}
          />
          <input
            type="search"
            className="rsd-input"
            style={{ paddingLeft: 38 }}
            placeholder="Buscar empresa, contato ou projeto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="rsd-select"
          style={{ width: 240 }}
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          aria-label="Filtrar por ação"
        >
          <option value="todas">Todas as vendas ({state.deals.filter((d) => !d.closedStatus).length})</option>
          <option value="atrasadas">Atrasadas ({state.deals.filter((d) => !d.closedStatus && d.isOverdue).length})</option>
          <option value="aguardando">Proposta aguardando resposta</option>
          <option value="sem_acao">Sem próxima ação</option>
        </select>
      </div>

      {/* Abas numeradas em viewport estreito */}
      <div className={styles.mobileStageTabs} role="tablist">
        {STAGES.map((st) => {
          const count = openDeals.filter((d) => d.stage === st.id).length;
          return (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={mobileStage === st.id}
              className={`${styles.mobileStageTab} ${
                mobileStage === st.id ? styles.mobileStageTabActive : ""
              }`}
              onClick={() => setMobileStage(st.id)}
            >
              <span className="rsd-mono">{st.num}</span>
              <span>{st.label}</span>
              <span className="rsd-mono">({count})</span>
            </button>
          );
        })}
      </div>

      <div className={styles.board} data-tour="crm-board">
        {STAGES.map((st) => {
          const items = openDeals.filter((d) => d.stage === st.id);
          return (
            <section
              key={st.id}
              className={`${styles.column} ${
                mobileStage !== st.id ? styles.colHiddenMobile : ""
              }`}
            >
              <div className={styles.colHead}>
                <h2 className={styles.colTitle}>{st.label}</h2>
                <span className="rsd-badge rsd-badge-neutral rsd-mono">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div style={{ padding: "20px 10px", textAlign: "center", fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                  {st.id === "contrato_fechado" ? (
                    <>
                      Seu primeiro contrato aparecerá aqui.{" "}
                      <Link href="/vender/propostas" style={{ color: "var(--rsd-marca-texto)", fontWeight: 600 }}>
                        Ver propostas
                      </Link>
                    </>
                  ) : (
                    "Nenhuma oportunidade nesta etapa."
                  )}
                </div>
              ) : (
                items.map((deal) => (
                  <article
                    key={deal.id}
                    className={`${styles.dealCard} ${
                      deal.isOverdue ? styles.dealOverdue : ""
                    }`}
                    data-gesto="cartao"
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "var(--rsd-fs-apoio)" }}>
                        {deal.companyName}
                      </div>
                      <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
                        {deal.projectTitle} · {deal.contactName}
                      </div>
                    </div>

                    <div
                      className="rsd-mono"
                      style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-marca-texto)" }}
                    >
                      R$ {deal.setupValue.toLocaleString("pt-BR")} + R$ {deal.monthlyValue}/mês
                    </div>

                    <div
                      className={`${styles.actionBox} ${
                        deal.isOverdue ? styles.actionBoxWarn : ""
                      }`}
                    >
                      {deal.isOverdue ? "Atrasada · " : ""}
                      {deal.nextActionTitle || "Definir próximo passo"}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                      <select
                        aria-label={`Mover etapa de ${deal.companyName}`}
                        value={deal.stage}
                        onChange={(e) =>
                          moveDealStage(deal.id, e.target.value as DealStage)
                        }
                        className="rsd-select"
                        style={{ minHeight: 32, fontSize: "0.72rem", padding: "0 10px", maxWidth: 138 }}
                      >
                        {STAGES.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            Mover: {opt.label}
                          </option>
                        ))}
                      </select>

                      <Link
                        href={`/vender/crm/${deal.id}`}
                        className="rsd-btn rsd-btn-ghost rsd-btn-sm"
                        style={{ padding: "0 8px" }}
                        data-gesto="linha"
                      >
                        Ficha
                        <span data-seta>
                          <ArrowRight size={13} />
                        </span>
                      </Link>
                    </div>
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>

      {/* Seção Encerradas recolhível */}
      <section className={`rsd-card ${styles.closedWrap}`}>
        <button
          type="button"
          onClick={() => setShowClosed((v) => !v)}
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 700,
            fontSize: "var(--rsd-fs-apoio)",
          }}
        >
          <span>
            Encerradas ({closedDeals.length} · Perdidas, arquivadas e desclassificadas)
          </span>
          {showClosed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showClosed && (
          <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
            {closedDeals.map((d) => (
              <div
                key={d.id}
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "var(--rsd-canvas)",
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 8,
                  fontSize: "var(--rsd-fs-meta)",
                }}
              >
                <div>
                  <strong>{d.companyName}</strong> · {d.lossReason}
                </div>
                <span className="rsd-badge rsd-badge-neutral">{d.closedStatus}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {showNewModal && (
        <div
          className={styles.modalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowNewModal(false);
          }}
        >
          <form onSubmit={handleCreate} className={styles.modal}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <strong>Nova oportunidade no CRM</strong>
              <button type="button" onClick={() => setShowNewModal(false)}>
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
                placeholder="Contato principal"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <select
                className="rsd-select"
                value={agentSlug}
                onChange={(e) => setAgentSlug(e.target.value as AgentSlug)}
              >
                <option value="clinicas-estetica">Agente Clínicas & Estética (LGPD)</option>
                <option value="sdr-anunciantes">Agente SDR para Anunciantes</option>
                <option value="restaurante-delivery">Agente Restaurante & Delivery</option>
              </select>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  type="number"
                  className="rsd-input"
                  value={setupValue}
                  onChange={(e) => setSetupValue(Number(e.target.value))}
                  placeholder="Implantação R$"
                />
                <input
                  type="number"
                  className="rsd-input"
                  value={monthlyValue}
                  onChange={(e) => setMonthlyValue(Number(e.target.value))}
                  placeholder="Mensalidade R$"
                />
              </div>
              <button type="submit" className="rsd-btn rsd-btn-brand">
                Salvar oportunidade
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function CrmPage() {
  return (
    <Suspense fallback={<div className="rsd-card" style={{ padding: 24 }}>Carregando CRM...</div>}>
      <CrmInner />
    </Suspense>
  );
}
