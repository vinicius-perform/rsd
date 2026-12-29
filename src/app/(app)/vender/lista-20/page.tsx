"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Send,
  X,
} from "lucide-react";
import type { AgentSlug, BusinessStatus, LocalBusiness } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./lista20.module.css";

const STATUS_LABELS: Record<BusinessStatus, string> = {
  nao_abordado: "Não abordado",
  escuta_feita: "Escuta feita",
  reuniao_marcada: "Reunião marcada",
  proposta_enviada: "Proposta enviada",
  cliente_fechado: "1º Cliente fechado",
};

function buildListeningScript(biz: LocalBusiness, firstName: string): string {
  const contact = biz.contactName ? biz.contactName.split(" ")[0] : "pessoal";
  if (biz.category === "Clínica / Estética") {
    return `Oi ${contact}, tudo bem? Aqui é o ${firstName}, moro aqui perto (${biz.neighborhood}). Estou montando sistemas simples de atendimento e agendamento no WhatsApp para clínicas e queria tirar uma dúvida rápida: hoje vocês perdem muita mensagem de paciente que chama fora do horário ou conseguem responder tudo na hora?`;
  }
  if (biz.category === "Restaurante / Delivery") {
    return `Oi ${contact}, tudo bem? Aqui é o ${firstName} aqui do bairro! Estou estudando como ajudar deliveries locais no WhatsApp nos horários de pico. Sexta e sábado costuma acumular muita mensagem repetida de cardápio e taxa de entrega por aí?`;
  }
  return `Oi ${contact}, tudo bem? Aqui é o ${firstName} aqui da região (${biz.neighborhood}). Vi que a ${biz.name} atende bastante pelo WhatsApp e queria ouvir sua opinião rápida: hoje vocês conseguem responder na hora quem chama ou às vezes acumula mensagem no dia corrido?`;
}

export default function Lista20Page() {
  const router = useRouter();
  const {
    state,
    addBusiness,
    logListeningConversation,
    promoteBusinessToCrm,
    notify,
  } = usePlatform();

  const [tab, setTab] = useState<"todos" | "pendentes" | "escuta" | "crm">("todos");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  // Form
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<LocalBusiness["category"]>("Clínica / Estética");
  const [neighborhood, setNeighborhood] = useState("");
  const [contactName, setContactName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [painNotes, setPainNotes] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.businesses.filter((b) => {
      if (tab === "pendentes" && b.status !== "nao_abordado") return false;
      if (tab === "escuta" && b.status === "nao_abordado") return false;
      if (tab === "crm" && !b.promotedToCrm) return false;
      if (q) {
        return (
          b.name.toLowerCase().includes(q) ||
          b.neighborhood.toLowerCase().includes(q) ||
          b.contactName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.businesses, tab, search]);

  const mappedPct = Math.min(100, Math.round((state.businesses.length / 20) * 100));
  const listenedCount = state.businesses.filter(
    (b) => b.status !== "nao_abordado"
  ).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const recAgent: AgentSlug =
      category === "Clínica / Estética"
        ? "clinicas-estetica"
        : category === "Restaurante / Delivery"
          ? "restaurante-delivery"
          : "sdr-anunciantes";

    addBusiness({
      name: name.trim(),
      category,
      neighborhood: neighborhood.trim() || "Meu bairro",
      contactName: contactName.trim() || "Responsável",
      whatsapp: whatsapp.replace(/\D/g, ""),
      recommendedAgentSlug: recAgent,
      painNotes: painNotes.trim(),
    });
    setName("");
    setNeighborhood("");
    setContactName("");
    setWhatsapp("");
    setPainNotes("");
    setShowAdd(false);
  };

  return (
    <div>
      <header className={styles.header}>
        <div>
          <span className="rsd-badge rsd-badge-brand">Semana 1 em paralelo</span>
          <h1 className={styles.title} style={{ marginTop: 6 }}>
            Lista dos 20 Negócios do Bairro
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Comece por negócios conhecidos perto de você. Meta diária: 1 conversa
            curta de escuta, só para ouvir problemas reais.
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() => setShowAdd((v) => !v)}
          >
            {showAdd ? <X size={15} /> : <Plus size={15} />}
            {showAdd ? "Fechar cadastro" : "Adicionar negócio"}
          </button>
        </div>
      </header>

      <div className={styles.bannerGrid}>
        <section className={`rsd-card ${styles.progressCard}`} data-tour="meta-20">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <strong style={{ fontSize: "1.02rem" }}>
              Progresso da Lista dos 20
            </strong>
            <span className="rsd-mono" style={{ fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
              {state.businesses.length} / 20 mapeados ({mappedPct}%)
            </span>
          </div>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${mappedPct}%` }} />
          </div>
          <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 8 }}>
            {listenedCount} negócios já ouvidos · Faltam{" "}
            {Math.max(0, 20 - state.businesses.length)} para completar sua lista
            da Semana 1.
          </p>
        </section>

        <section className={`rsd-card-nevoa ${styles.progressCard}`} data-tour="escuta-hoje">
          <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
            META DE HOJE (15 MIN)
          </div>
          <strong style={{ fontSize: "1.05rem", display: "block", marginTop: 4 }}>
            {state.dailyListeningCount > 0
              ? `${state.dailyListeningCount} conversa(s) de escuta feita(s) hoje!`
              : "0 de 1 conversa de escuta hoje"}
          </strong>
          <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Escolha 1 negócio abaixo, mande a mensagem curta e clique em
            &ldquo;Registrar escuta&rdquo;.
          </p>
        </section>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className={`rsd-card ${styles.addPanel}`}>
          <strong style={{ fontSize: "1rem" }}>Cadastrar negócio conhecido do bairro</strong>
          <div className={styles.formGrid}>
            <input
              type="text"
              required
              className="rsd-input"
              placeholder="Nome do negócio *"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <select
              className="rsd-select"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as LocalBusiness["category"])
              }
            >
              <option value="Clínica / Estética">Clínica / Estética</option>
              <option value="Negócio que anuncia">Negócio que anuncia</option>
              <option value="Restaurante / Delivery">Restaurante / Delivery</option>
              <option value="Serviço local">Serviço local</option>
            </select>
            <input
              type="text"
              className="rsd-input"
              placeholder="Bairro / Região"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
            />
            <input
              type="text"
              className="rsd-input"
              placeholder="Nome do dono ou contato"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
            <input
              type="text"
              className="rsd-input"
              placeholder="WhatsApp (ex.: 11999998888)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
          <textarea
            className="rsd-textarea"
            placeholder="Por que você conhece esse negócio ou qual dor já percebeu? (opcional)"
            value={painNotes}
            onChange={(e) => setPainNotes(e.target.value)}
          />
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button type="submit" className="rsd-btn rsd-btn-brand rsd-btn-sm">
              Salvar na Lista dos 20
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={() => setShowAdd(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className={styles.toolbar}>
        <SegmentedTabs
          ariaLabel="Filtrar negócios"
          value={tab}
          onChange={setTab}
          items={[
            { id: "todos", label: "Todos", meta: state.businesses.length },
            {
              id: "pendentes",
              label: "Não abordados",
              meta: state.businesses.filter((b) => b.status === "nao_abordado").length,
            },
            { id: "escuta", label: "Escuta feita", meta: listenedCount },
            {
              id: "crm",
              label: "No CRM",
              meta: state.businesses.filter((b) => b.promotedToCrm).length,
            },
          ]}
        />

        <div style={{ position: "relative", width: "min(280px, 100%)" }}>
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
            placeholder="Filtrar por nome ou bairro..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.list}>
        {filtered.map((biz, idx) => {
          const script = buildListeningScript(biz, state.profile.firstName);
          const cleanPhone = biz.whatsapp.replace(/\D/g, "");
          const waHref = `https://wa.me/${cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`}?text=${encodeURIComponent(script)}`;

          return (
            <article
              key={biz.id}
              className={`rsd-card ${styles.bizCard}`}
              data-tour={idx === 0 ? "biz-0" : undefined}
            >
              <div className={styles.bizTop}>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <h2 style={{ fontSize: "1.06rem", fontWeight: 700 }}>{biz.name}</h2>
                    <span className="rsd-badge rsd-badge-neutral">{biz.category}</span>
                    <span
                      className={`rsd-badge ${
                        biz.status === "nao_abordado"
                          ? "rsd-badge-warn"
                          : "rsd-badge-brand"
                      }`}
                    >
                      {STATUS_LABELS[biz.status]}
                    </span>
                  </div>
                  <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4, display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={12} /> {biz.neighborhood}
                    </span>
                    <span>Contato: <strong>{biz.contactName}</strong></span>
                    {biz.painNotes && <span>Dor anotada: {biz.painNotes}</span>}
                  </div>
                </div>

                <Link
                  href={`/agentes/${biz.recommendedAgentSlug}`}
                  className="rsd-badge rsd-badge-brand"
                >
                  Agente ideal →
                </Link>
              </div>

              <div className={styles.scriptBox}>
                <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-tinta-3)", marginBottom: 4 }}>
                  ROTEIRO CURTO DE ESCUTA (SEM EMPURRAR VENDA)
                </div>
                &ldquo;{script}&rdquo;
              </div>

              <div className={styles.bizActions}>
                <button
                  type="button"
                  className="rsd-btn rsd-btn-outline rsd-btn-sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(script);
                    notify("Roteiro curto copiado!");
                  }}
                >
                  <Copy size={14} />
                  Copiar mensagem
                </button>

                {cleanPhone && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rsd-btn rsd-btn-outline rsd-btn-sm"
                  >
                    <MessageCircle size={14} />
                    Abrir WhatsApp
                  </a>
                )}

                <button
                  type="button"
                  className="rsd-btn rsd-btn-brand rsd-btn-sm"
                  onClick={() => logListeningConversation(biz.id)}
                >
                  <Check size={14} />
                  {biz.status === "nao_abordado"
                    ? "Registrar escuta hoje"
                    : "Registrar nova conversa"}
                </button>

                {biz.promotedToCrm ? (
                  <Link
                    href="/vender/crm"
                    className="rsd-btn rsd-btn-ghost rsd-btn-sm"
                    data-gesto="linha"
                  >
                    Ver no CRM
                    <span data-seta>
                      <ArrowRight size={14} />
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="rsd-btn rsd-btn-primary rsd-btn-sm"
                    onClick={() => {
                      const deal = promoteBusinessToCrm(biz.id);
                      if (deal) router.push(`/vender/crm/${deal.id}`);
                    }}
                  >
                    <Send size={14} />
                    Mover para CRM
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
