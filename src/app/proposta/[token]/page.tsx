"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, ShieldCheck } from "lucide-react";
import { INITIAL_PLATFORM_STATE } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function PropostaPublicaPage() {
  const params = useParams<{ token: string }>();
  const { state, brand } = usePlatform();
  const [accepted, setAccepted] = useState(false);

  const proposal =
    state.proposals.find((p) => p.publicToken === params.token) ??
    INITIAL_PLATFORM_STATE.proposals.find((p) => p.publicToken === params.token) ??
    state.proposals[0];

  useEffect(() => {
    if (!params.token) return;
    const start = Date.now();
    // Registra abertura imediata
    fetch(`/api/propostas/${encodeURIComponent(params.token)}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dwellSeconds: 1 }),
    }).catch(() => {});

    // Atualiza tempo de leitura a cada 5 segundos
    const timer = window.setInterval(() => {
      const elapsed = Math.max(1, Math.round((Date.now() - start) / 1000));
      fetch(`/api/propostas/${encodeURIComponent(params.token)}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dwellSeconds: elapsed }),
      }).catch(() => {});
    }, 5000);

    return () => window.clearInterval(timer);
  }, [params.token]);

  if (!proposal || !proposal.linkActive) {
    return (
      <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24 }}>
        <div className="rsd-card" style={{ padding: 32, maxWidth: 440, textAlign: "center" }}>
          <h1 style={{ fontSize: "1.2rem" }}>Link de proposta indisponível</h1>
          <p style={{ color: "var(--rsd-tinta-2)", marginTop: 8, fontSize: "var(--rsd-fs-meta)" }}>
            Esta proposta foi desativada ou atualizada pelo remetente.
          </p>
        </div>
      </main>
    );
  }

  const cleanWa = state.profile.commercialWhatsapp.replace(/\D/g, "");
  const waApprove = `https://wa.me/${cleanWa.startsWith("55") ? cleanWa : `55${cleanWa}`}?text=${encodeURIComponent(`Olá ${state.profile.firstName}! Li a proposta ${proposal.versionLabel} para ${proposal.companyName} e gostaria de aprovar para começarmos.`)}`;

  return (
    <main style={{ minHeight: "100dvh", background: "var(--rsd-canvas)", padding: "32px 16px 64px" }}>
      <article
        className="rsd-card"
        style={{
          maxWidth: 820,
          margin: "0 auto",
          padding: "clamp(22px, 4vw, 44px)",
          borderTop: `6px solid ${state.profile.proposalPrimaryColor}`,
          display: "grid",
          gap: 24,
        }}
      >
        <header style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14, borderBottom: "1px solid var(--rsd-linha)", paddingBottom: 18 }}>
          <div>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: 999,
                background: state.profile.proposalAccentColor,
                color: state.profile.proposalSecondaryColor,
                fontSize: "0.74rem",
                fontWeight: 700,
              }}
            >
              Proposta Comercial · {proposal.versionLabel}
            </span>
            <h1 style={{ fontSize: "var(--rsd-fs-hero)", fontWeight: 700, marginTop: 10 }}>
              Para {proposal.companyName}
            </h1>
            <p style={{ color: "var(--rsd-tinta-2)", fontSize: "var(--rsd-fs-apoio)" }}>
              {proposal.title}
            </p>
          </div>
          <div style={{ textAlign: "right", fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            <strong>{state.profile.companyName || brand.name}</strong>
            <div>{state.profile.signerName}</div>
            <div>Validade: {proposal.validUntilLabel}</div>
          </div>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Implantação</div>
            <strong className="rsd-mono" style={{ fontSize: "1.4rem" }}>
              R$ {proposal.setupValue.toLocaleString("pt-BR")}
            </strong>
          </div>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Acompanhamento mensal</div>
            <strong className="rsd-mono" style={{ fontSize: "1.4rem" }}>
              R$ {proposal.monthlyValue.toLocaleString("pt-BR")}/mês
            </strong>
          </div>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Estimativa excedente WhatsApp</div>
            <strong className="rsd-mono" style={{ fontSize: "1.4rem" }}>
              ~R$ {proposal.estimatedWhatsappCost}/mês
            </strong>
          </div>
        </div>

        <section>
          <h2 style={{ fontSize: "1.08rem", fontWeight: 700, marginBottom: 10 }}>
            O que você recebe
          </h2>
          <ul style={{ display: "grid", gap: 8, fontSize: "var(--rsd-fs-apoio)" }}>
            {proposal.scopeItems.map((it) => (
              <li key={it}>✓ {it}</li>
            ))}
          </ul>
        </section>

        <section style={{ padding: 16, borderRadius: 16, background: "var(--rsd-atencao-bg)", border: "1px solid var(--rsd-atencao-borda)", color: "var(--rsd-atencao)", fontSize: "var(--rsd-fs-meta)", display: "grid", gap: 6 }}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={16} /> Transparência & Segurança
          </strong>
          {proposal.includesWhatsappClause && (
            <p>
              • Mensagens de resposta acima das 1.000 gratuitas mensais no
              WhatsApp são faturadas diretamente na conta comercial da empresa
              contratante.
            </p>
          )}
          {proposal.includesLgpdClause && (
            <p>
              • Em conformidade com a LGPD, o agente realiza exclusivamente
              atendimento administrativo e agendamento — sem orientação médica ou
              prescrição.
            </p>
          )}
        </section>

        <footer style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTop: "1px solid var(--rsd-linha)" }}>
          {accepted ? (
            <div className="rsd-badge rsd-badge-brand" style={{ padding: "10px 16px", fontSize: "var(--rsd-fs-meta)" }}>
              <CheckCircle2 size={16} />
              Interesse de aprovação registrado! Fale no WhatsApp para iniciar os 7 dias de homologação.
            </div>
          ) : (
            <button
              type="button"
              className="rsd-btn rsd-btn-brand"
              onClick={() => setAccepted(true)}
            >
              <CheckCircle2 size={16} />
              Aprovar proposta
            </button>
          )}

          {cleanWa && (
            <a
              href={waApprove}
              target="_blank"
              rel="noopener noreferrer"
              className="rsd-btn rsd-btn-outline"
            >
              <MessageCircle size={15} />
              Conversar no WhatsApp
            </a>
          )}
        </footer>
      </article>
    </main>
  );
}
