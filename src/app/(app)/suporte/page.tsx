"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  MessageSquareText,
  Search,
  Send,
  X,
} from "lucide-react";
import { SUPPORT_FAQS, SUPPORT_GUIDES } from "@/lib/data/seed";
import type { SupportGuide } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function SuportePage() {
  const { openMentorWithContext, notify } = usePlatform();
  const [query, setQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string>(SUPPORT_FAQS[0].id);
  const [activeGuide, setActiveGuide] = useState<SupportGuide | null>(null);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");

  const guides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORT_GUIDES;
    return SUPPORT_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.area.toLowerCase().includes(q)
    );
  }, [query]);

  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORT_FAQS;
    return SUPPORT_FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14 }}>
        <div>
          <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700 }}>
            Central de Ajuda
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Guias diretos, IA de ajuda sem gastar limite e perguntas respondidas
            com transparência total.
          </p>
        </div>
        <div style={{ position: "relative", width: "min(320px, 100%)" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--rsd-tinta-3)" }}
          />
          <input
            type="search"
            className="rsd-input"
            style={{ paddingLeft: 38 }}
            placeholder="Buscar guia ou dúvida..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        <div className="rsd-card" style={{ padding: 20 }}>
          <span className="rsd-badge rsd-badge-brand">01 · Guias rápidos</span>
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: 8 }}>
            {SUPPORT_GUIDES.length} guias passo a passo
          </h2>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Rotina 6x1, Lista dos 20, cobrança WhatsApp e LGPD em clínicas.
          </p>
        </div>

        <div className="rsd-card-nevoa" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="rsd-badge rsd-badge-brand">02 · IA de ajuda</span>
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700 }}>
            Pergunte sem gastar franquia
          </h2>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", flex: 1 }}>
            Tira dúvidas imediatas sobre uso da plataforma e roteiros.
          </p>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            style={{ width: "fit-content" }}
            onClick={() => openMentorWithContext("Central de Ajuda")}
          >
            <MessageSquareText size={14} />
            Perguntar à IA
          </button>
        </div>

        <div className="rsd-card" style={{ padding: 20 }}>
          <span className="rsd-badge rsd-badge-neutral">03 · Atendimento</span>
          <h2 style={{ fontSize: "1.02rem", fontWeight: 700, marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Headphones size={16} /> Suporte administrativo
          </h2>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Acesso, cobrança, garantia e dúvidas cadastrais — abra um pedido no
            formulário abaixo.
          </p>
        </div>
      </div>

      {/* Guias */}
      <section>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 12 }}>
          Guias passo a passo ({guides.length})
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
          {guides.map((g) => (
            <button
              key={g.slug}
              type="button"
              className="rsd-card"
              data-gesto="cartao"
              onClick={() => setActiveGuide(g)}
              style={{ padding: 18, textAlign: "left", display: "grid", gap: 6 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="rsd-badge rsd-badge-neutral">{g.area}</span>
                <span className="rsd-mono" style={{ fontSize: "0.72rem", color: "var(--rsd-tinta-3)" }}>
                  {g.readTime}
                </span>
              </div>
              <strong style={{ fontSize: "0.98rem" }}>{g.title}</strong>
              <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                {g.summary}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="rsd-card" style={{ padding: 22 }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 12 }}>
          Perguntas frequentes ({faqs.length})
        </h2>
        <div style={{ display: "grid", gap: 8 }}>
          {faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                style={{
                  borderRadius: 14,
                  border: "1px solid var(--rsd-linha)",
                  background: "var(--rsd-canvas)",
                  padding: "12px 16px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    textAlign: "left",
                    fontWeight: 600,
                    fontSize: "var(--rsd-fs-apoio)",
                  }}
                >
                  <span>{faq.question}</span>
                  {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
                {isOpen && (
                  <p style={{ marginTop: 10, fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Abrir chamado */}
      <form
        className="rsd-card"
        style={{ padding: 22, display: "grid", gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!ticketSubject.trim()) return;
          setTicketSubject("");
          setTicketDesc("");
          notify("Pedido de suporte registrado! Retornaremos por e-mail.");
        }}
      >
        <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>Abrir pedido de suporte</h2>
        <input
          type="text"
          required
          className="rsd-input"
          placeholder="O que você precisa resolver?"
          value={ticketSubject}
          onChange={(e) => setTicketSubject(e.target.value)}
        />
        <textarea
          className="rsd-textarea"
          placeholder="Descreva o que aconteceu..."
          value={ticketDesc}
          onChange={(e) => setTicketDesc(e.target.value)}
        />
        <div>
          <button type="submit" className="rsd-btn rsd-btn-primary rsd-btn-sm">
            <Send size={14} />
            Enviar pedido
          </button>
        </div>
      </form>

      {activeGuide && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "var(--rsd-scrim)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveGuide(null);
          }}
        >
          <div className="rsd-card" style={{ width: "min(540px, 100%)", padding: 24, animation: "rsd-modal-in 0.22s var(--rsd-ease-out)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
              <div>
                <span className="rsd-badge rsd-badge-brand">{activeGuide.area}</span>
                <h3 style={{ fontSize: "1.12rem", marginTop: 6 }}>{activeGuide.title}</h3>
              </div>
              <button type="button" onClick={() => setActiveGuide(null)}>
                <X size={20} />
              </button>
            </div>
            <ol style={{ display: "grid", gap: 10 }}>
              {activeGuide.steps.map((st, idx) => (
                <li
                  key={st}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "var(--rsd-canvas)",
                    fontSize: "var(--rsd-fs-meta)",
                  }}
                >
                  <strong className="rsd-mono" style={{ color: "var(--rsd-marca-texto)", marginRight: 8 }}>
                    0{idx + 1}
                  </strong>
                  {st}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
