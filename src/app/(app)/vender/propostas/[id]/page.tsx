"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Printer,
  Send,
  ShieldCheck,
} from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function PropostaDetalhePage() {
  const params = useParams<{ id: string }>();
  const {
    state,
    updateProposalStatus,
    toggleProposalLinkActive,
    syncProposalViews,
    notify,
  } = usePlatform();

  const proposal =
    state.proposals.find((p) => p.id === params.id) ?? state.proposals[0];

  useEffect(() => {
    if (proposal?.publicToken) {
      syncProposalViews(proposal.publicToken);
    }
  }, [proposal?.publicToken, syncProposalViews]);

  if (!proposal) return null;

  const publicPath = `/proposta/${proposal.publicToken}`;
  const fullUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${publicPath}`
      : publicPath;

  const totalViews = proposal.views.length;
  const followUpMsg = `Oi ${proposal.contactName.split(" ")[0]}, tudo bem? Vi que você conseguiu dar uma olhada na proposta da ${proposal.companyName}. Ficou alguma dúvida sobre os horários, a etapa de testes ou o funcionamento no WhatsApp? Posso te explicar em 3 minutos por áudio se preferir!`;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <Link href="/vender/propostas" className="rsd-btn rsd-btn-ghost rsd-btn-sm" style={{ paddingLeft: 6 }}>
          <ArrowLeft size={15} />
          Voltar às propostas
        </Link>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
            onClick={() => {
              navigator.clipboard?.writeText(fullUrl);
              notify("Link público rastreado copiado!");
            }}
          >
            <Copy size={14} />
            Copiar link
          </button>
          <Link
            href={publicPath}
            target="_blank"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
          >
            <ExternalLink size={14} />
            Abrir como o cliente
          </Link>
          <button
            type="button"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            Imprimir / PDF
          </button>
          {proposal.status === "rascunho" && (
            <button
              type="button"
              className="rsd-btn rsd-btn-primary rsd-btn-sm"
              onClick={() => updateProposalStatus(proposal.id, "enviada")}
            >
              <Send size={14} />
              Marcar como enviada
            </button>
          )}
          {proposal.status !== "aceita" && (
            <button
              type="button"
              className="rsd-btn rsd-btn-brand rsd-btn-sm"
              onClick={() => updateProposalStatus(proposal.id, "aceita")}
            >
              <Check size={14} />
              Confirmar contrato fechado
            </button>
          )}
        </div>
      </div>

      {/* Painel de Telemetria + Análise da Leitura */}
      <section className="rsd-card" style={{ padding: 20, display: "grid", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
          <div>
            <span className="rsd-badge rsd-badge-brand">
              {proposal.versionLabel} · {proposal.status.toUpperCase()}
            </span>
            <h1 style={{ fontSize: "1.25rem", fontWeight: 700, marginTop: 6 }}>
              {proposal.companyName}
            </h1>
            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
              Link público sem login: <code className="rsd-mono">{publicPath}</code>
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span className="rsd-badge rsd-badge-warn">
              <Eye size={13} />
              {totalViews} abertura(s) registrada(s)
            </span>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={() => toggleProposalLinkActive(proposal.id)}
            >
              {proposal.linkActive ? "Desativar link" : "Reativar link"}
            </button>
          </div>
        </div>

        {totalViews > 0 && (
          <div
            style={{
              padding: 16,
              borderRadius: 16,
              background: "var(--rsd-marca-nevoa)",
              border: "1px solid color-mix(in srgb, var(--rsd-marca) 26%, transparent)",
              display: "grid",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <strong style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-marca-texto)" }}>
                Análise da leitura & Follow-up sugerido
              </strong>
              <span className="rsd-mono" style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
                Última abertura: {proposal.views[0].openedAtLabel} · {proposal.views[0].dwellSeconds}s na página
              </span>
            </div>
            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta)" }}>
              &ldquo;{followUpMsg}&rdquo;
            </p>
            <div>
              <button
                type="button"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
                onClick={() => {
                  navigator.clipboard?.writeText(followUpMsg);
                  notify("Mensagem de follow-up copiada!");
                }}
              >
                <Copy size={13} />
                Copiar follow-up
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Prévia visual white-label da Proposta + Contrato */}
      <article
        className="rsd-card"
        style={{
          padding: "clamp(20px, 3.5vw, 38px)",
          borderTop: `6px solid ${state.profile.proposalPrimaryColor}`,
          display: "grid",
          gap: 22,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14, borderBottom: "1px solid var(--rsd-linha)", paddingBottom: 18 }}>
          <div>
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                borderRadius: 999,
                background: state.profile.proposalAccentColor,
                color: state.profile.proposalSecondaryColor,
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              Proposta Comercial & Acordo Base · {proposal.versionLabel}
            </span>
            <h2 style={{ fontSize: "1.45rem", fontWeight: 700, marginTop: 10 }}>
              Para {proposal.companyName}
            </h2>
            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
              Preparada por <strong>{state.profile.companyName || state.profile.name}</strong> ({state.profile.signerName})
            </p>
          </div>
          <div style={{ textAlign: "right", fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
            <div>Validade: {proposal.validUntilLabel}</div>
            <div>{state.profile.commercialWhatsapp}</div>
            <div>{state.profile.commercialEmail}</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Implantação única</div>
            <strong className="rsd-mono" style={{ fontSize: "1.3rem" }}>
              R$ {proposal.setupValue.toLocaleString("pt-BR")}
            </strong>
          </div>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Acompanhamento mensal</div>
            <strong className="rsd-mono" style={{ fontSize: "1.3rem" }}>
              R$ {proposal.monthlyValue.toLocaleString("pt-BR")}/mês
            </strong>
          </div>
          <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-canvas)", border: "1px solid var(--rsd-linha)" }}>
            <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>Excedente estimado WhatsApp*</div>
            <strong className="rsd-mono" style={{ fontSize: "1.3rem" }}>
              ~R$ {proposal.estimatedWhatsappCost}/mês
            </strong>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 8 }}>O que está incluído</h3>
          <ul style={{ display: "grid", gap: 6, fontSize: "var(--rsd-fs-meta)" }}>
            {proposal.scopeItems.map((it) => (
              <li key={it}>✓ {it}</li>
            ))}
          </ul>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          <div style={{ padding: 14, borderRadius: 14, background: "var(--rsd-canvas)" }}>
            <strong style={{ fontSize: "var(--rsd-fs-meta)" }}>Fora do escopo</strong>
            <ul style={{ marginTop: 6, display: "grid", gap: 4, fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
              {proposal.outOfScopeItems.map((it) => (
                <li key={it}>• {it}</li>
              ))}
            </ul>
          </div>
          <div style={{ padding: 14, borderRadius: 14, background: "var(--rsd-canvas)" }}>
            <strong style={{ fontSize: "var(--rsd-fs-meta)" }}>O que precisamos do cliente</strong>
            <ul style={{ marginTop: 6, display: "grid", gap: 4, fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
              {proposal.clientPrerequisites.map((it) => (
                <li key={it}>• {it}</li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ padding: 16, borderRadius: 16, background: "var(--rsd-atencao-bg)", border: "1px solid var(--rsd-atencao-borda)", fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-atencao)", display: "grid", gap: 6 }}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={15} /> Cláusulas de Transparência & Segurança Inclusas
          </strong>
          {proposal.includesWhatsappClause && (
            <p>
              • <strong>Custos WhatsApp (regra pós-out/2026):</strong> respostas
              acima da franquia gratuita de 1.000 mensagens/mês são faturadas
              diretamente na conta comercial da Contratante.
            </p>
          )}
          {proposal.includesLgpdClause && (
            <p>
              • <strong>LGPD Dados Sensíveis:</strong> o agente atua estritamente
              no atendimento administrativo e agendamento, sem orientação médica,
              diagnóstico ou prescrição.
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
