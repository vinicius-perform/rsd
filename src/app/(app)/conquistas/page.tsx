"use client";

import Link from "next/link";
import { Award, CheckCircle2, Copy, Printer, Share2 } from "lucide-react";
import { CAIXA_RAPIDO_LESSONS, COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function ConquistasPage() {
  const { state, brand, notify } = usePlatform();

  const allCourseLessons = COURSE_MODULES.flatMap((m) => m.lessons);
  const totalLessons = allCourseLessons.length;
  const doneLessons = allCourseLessons.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const pct = Math.round((doneLessons / Math.max(1, totalLessons)) * 100);

  const caixaDone = CAIXA_RAPIDO_LESSONS.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;

  const milestones = [
    {
      title: "1º Agente em Testes",
      desc: "Concluir etapas iniciais de implementação de 1 dos 3 agentes validados.",
      done: Object.values(state.agentCompletedSteps).some((arr) => arr.length >= 2),
      href: "/agentes",
    },
    {
      title: "Base do Caixa Rápido (Aulas 0 a 2)",
      desc: "Dominar produto e oferta, funcionamento da IA e estrutura de contexto.",
      done: ["cr-0", "cr-1", "cr-2"].every((id) =>
        state.completedLessonIds.includes(id)
      ),
      progress: `${["cr-0", "cr-1", "cr-2"].filter((id) => state.completedLessonIds.includes(id)).length}/3`,
      href: "/caixa-rapido",
    },
    {
      title: "Tráfego e Atendimento com IA",
      desc: "Concluir as aulas de campanhas com IA e atendimento automatizado de leads.",
      done: ["cr-3", "cr-4"].every((id) =>
        state.completedLessonIds.includes(id)
      ),
      progress: `${["cr-3", "cr-4"].filter((id) => state.completedLessonIds.includes(id)).length}/2`,
      href: "/caixa-rapido/aula/cr-3",
    },
    {
      title: "Caixa Rápido Completo",
      desc: "Concluir todas as 6 aulas, incluindo margem e cálculo de lucro.",
      done: caixaDone === CAIXA_RAPIDO_LESSONS.length,
      progress: `${caixaDone}/${CAIXA_RAPIDO_LESSONS.length}`,
      href: "/caixa-rapido",
    },
  ];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header>
        <span className="rsd-badge rsd-badge-brand">Marcos reais & Curso Livre</span>
        <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700, marginTop: 6 }}>
          Suas Conquistas
        </h1>
        <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
          Aqui o sucesso não é só colecionar PDF — é acompanhar seus 4 marcos
          concretos até o primeiro cliente fechado.
        </p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
        {milestones.map((ms) => (
          <Link
            key={ms.title}
            href={ms.href}
            className={ms.done ? "rsd-card-nevoa" : "rsd-card"}
            data-gesto="cartao"
            style={{ padding: 20, display: "grid", gap: 8 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <CheckCircle2
                size={22}
                color={ms.done ? "var(--rsd-marca)" : "var(--rsd-tinta-3)"}
              />
              <span className={`rsd-badge ${ms.done ? "rsd-badge-brand" : "rsd-badge-neutral"}`}>
                {ms.done ? "Conquistado" : ms.progress ?? "Em andamento"}
              </span>
            </div>
            <strong style={{ fontSize: "1rem" }}>{ms.title}</strong>
            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
              {ms.desc}
            </p>
          </Link>
        ))}
      </div>

      {/* Certificado de Curso Livre (nunca "graduação") */}
      <section className="rsd-card" style={{ padding: 26, display: "grid", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <div>
            <span className="rsd-badge rsd-badge-neutral">
              <Award size={13} /> Certificado de Conclusão · Curso Livre
            </span>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginTop: 6 }}>
              Formação Prática em Implementação de Agentes de IA
            </h2>
            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
              Progresso das aulas: <strong className="rsd-mono">{doneLessons}/{totalLessons} ({pct}%)</strong> · Curso livre (não constitui graduação MEC).
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(`CERT-${state.profile.initials}-2026-CL`);
                notify("Código de verificação copiado!");
              }}
            >
              <Copy size={14} />
              Copiar código
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Imprimir PDF
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-primary rsd-btn-sm"
              onClick={() => notify("Link preparado para adicionar ao perfil LinkedIn.")}
            >
              <Share2 size={14} />
              LinkedIn
            </button>
          </div>
        </div>

        <article
          style={{
            padding: "28px 24px",
            borderRadius: 20,
            border: "2px solid var(--rsd-marca)",
            background: "var(--rsd-marca-nevoa)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "0.72rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--rsd-marca-texto)", fontWeight: 700 }}>
            Certificado de Curso Livre · {brand.name}
          </div>
          <div style={{ fontSize: "1.6rem", fontWeight: 700, margin: "10px 0 4px" }}>
            {state.profile.name}
          </div>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", maxWidth: 520, margin: "0 auto" }}>
            Em formação prática na trilha de 8 semanas de implementação de agentes
            de IA para pequenos negócios locais (Clínicas, SDR e Delivery).
          </p>
          <div className="rsd-mono" style={{ fontSize: "0.75rem", color: "var(--rsd-tinta-3)", marginTop: 14 }}>
            Código: CERT-{state.profile.initials}-2026-CL · Aulas concluídas: {doneLessons}/{totalLessons}
          </div>
        </article>
      </section>
    </div>
  );
}
