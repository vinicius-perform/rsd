"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function ContaUsoPage() {
  const { state } = usePlatform();
  const q = state.quotas;

  const items = [
    {
      name: "Propostas rastreadas",
      used: q.proposalsUsed,
      limit: q.proposalsLimit,
      unit: "propostas no mês",
    },
    {
      name: "Reuniões & Simulador (gravação/IA)",
      used: q.meetingsMinutesUsed,
      limit: q.meetingsMinutesLimit,
      unit: "minutos no mês",
    },
    {
      name: "Adaptador Rápido (Estúdio)",
      used: q.studioUsed,
      limit: q.studioLimit,
      unit: "planos no mês",
    },
  ];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700 }}>
            Uso do Plano
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)" }}>
            Franquias renovadas todo dia 1º (horário de Brasília). Plano atual:{" "}
            <strong>{state.profile.planLabel}</strong>.
          </p>
        </div>
        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/conta" className="rsd-btn rsd-btn-outline rsd-btn-sm">Perfil</Link>
          <Link href="/conta/uso" className="rsd-btn rsd-btn-primary rsd-btn-sm">Uso do plano</Link>
          <Link href="/conta/privacidade" className="rsd-btn rsd-btn-outline rsd-btn-sm">Privacidade & LGPD</Link>
        </nav>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {items.map((item) => {
          const remaining = Math.max(0, item.limit - item.used);
          const pct = Math.min(100, Math.round((item.used / item.limit) * 100));
          return (
            <div key={item.name} className="rsd-card" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, fontSize: "1rem" }}>{item.name}</div>
              <div className="rsd-mono" style={{ fontSize: "1.35rem", fontWeight: 700, marginTop: 8, color: "var(--rsd-marca-texto)" }}>
                Restam {remaining} de {item.limit}
              </div>
              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                {item.unit}
              </div>
              <div style={{ height: 7, borderRadius: 999, background: "var(--rsd-realce)", overflow: "hidden", marginTop: 12 }}>
                <div style={{ width: `${Math.max(4, pct)}%`, height: "100%", background: "var(--rsd-marca)" }} />
              </div>
            </div>
          );
        })}

        <div className="rsd-card-nevoa" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: "1rem" }}>Check-ins de Encontros ao Vivo</div>
          <div className="rsd-mono" style={{ fontSize: "1.35rem", fontWeight: 700, marginTop: 8, color: "var(--rsd-marca-texto)" }}>
            {q.mentorshipCheckinsRemaining} disponíveis
          </div>
          <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Inclui {q.mentorshipCheckinsRollover} guardados de meses anteriores
            (acumuláveis até 24 check-ins).
          </p>
        </div>
      </div>

      <section className="rsd-card" style={{ padding: 22 }}>
        <h2 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 8 }}>
          O que NÃO consome franquia (ilimitado)
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {[
            "Mentor IA (widget e tela cheia)",
            "Todas as aulas da Trilha 8 semanas",
            "Os 3 agentes validados e demos",
            "Lista dos 20 negócios do bairro",
            "CRM da Primeira Venda",
            "Conquistas e certificado de curso livre",
          ].map((x) => (
            <span key={x} className="rsd-badge rsd-badge-brand">
              <CheckCircle2 size={13} /> {x}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
