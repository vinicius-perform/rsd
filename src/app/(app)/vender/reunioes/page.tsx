"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Mic,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./reunioes.module.css";

const SIMULATOR_SCENARIOS = [
  {
    id: "chatgpt",
    label: "Objeção #1 · 'Já uso ChatGPT'",
    clientLine:
      "\"Olha, eu já conheço o ChatGPT, até uso aqui no celular às vezes. Por que eu pagaria alguém para montar isso?\"",
    idealAnswer:
      "O ChatGPT no celular depende de você ou da sua equipe abrir e digitar. O que eu monto é o agente conectado direto no seu WhatsApp comercial: ele responde o cliente às 21h em 20 segundos, tira dúvidas de horário/serviço e agenda sozinho na sua agenda.",
    checklist: ["Não desmereceu o ChatGPT", "Mostrou diferença entre manual vs automático no WhatsApp", "Conectou com perda de cliente fora do horário"],
  },
  {
    id: "iniciante",
    label: "Objeção #2 · 'Você está começando?'",
    clientLine:
      "\"Você parece bem novo nisso. Quantas empresas grandes você já atendeu? Tenho receio de contratar e dar problema no meu atendimento.\"",
    idealAnswer:
      "Falo com total transparência: estou construindo meus primeiros casos aqui na região — e justamente por isso você tem meu acompanhamento direto, valor de entrada muito mais justo e 7 dias de testes acompanhados com checklist obrigatório antes de rodar definitivo.",
    checklist: ["Foi 100% honesto (sem inventar portfólio)", "Transformou proximidade em vantagem", "Citou checklist de testes e 7 dias de homologação"],
  },
  {
    id: "app99",
    label: "Objeção #3 · 'Tem ferramenta de R$ 99'",
    clientLine:
      "\"Pesquisei aqui e vi umas plataformas prontas de chatbot por R$ 99 por mês. Por que o seu serviço custa mais?\"",
    idealAnswer:
      "A ferramenta de R$ 99 te entrega o painel vazio — você ou sua recepcionista teriam que parar horas para configurar fluxos, criar travas de erro e dar manutenção todo mês. Comigo você não compra software cru: eu entrego o agente pronto no seu negócio e cuido dos ajustes.",
    checklist: ["Diferenciou software vazio vs implementação feita", "Mostrou economia de tempo do dono", "Reforçou manutenção mensal inclusa"],
  },
];

export default function ReunioesPage() {
  const { state, addMeeting } = usePlatform();
  const [tab, setTab] = useState<"proximas" | "simulador" | "historico">(
    "simulador"
  );
  const [scenarioId, setScenarioId] = useState(SIMULATOR_SCENARIOS[0].id);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [simResult, setSimResult] = useState<{
    score: number;
    feedback: string;
  } | null>(null);

  const [showSchedule, setShowSchedule] = useState(false);
  const [companyName, setCompanyName] = useState(
    state.businesses[0]?.name ?? ""
  );
  const [contactName, setContactName] = useState(
    state.businesses[0]?.contactName ?? ""
  );
  const [dateLabel, setDateLabel] = useState("30 dez. 2026");
  const [timeLabel, setTimeLabel] = useState("19:00");
  const [consent, setConsent] = useState(false);

  const scenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === scenarioId) ??
    SIMULATOR_SCENARIOS[0];

  const handleEvaluateSim = (e: React.FormEvent) => {
    e.preventDefault();
    const len = studentAnswer.trim().length;
    const score = Math.min(94, Math.max(58, 55 + Math.round(len / 8)));
    const feedback =
      len < 45
        ? "Sua resposta está um pouco curta. Tente reconhecer o ponto do empresário primeiro e depois mostrar o benefício prático no WhatsApp dele."
        : "Boa estrutura! Você manteve o tom calmo e direto. Compare com o roteiro recomendado abaixo para lapidar a frase final e já puxar para a demonstração de 2 minutos.";
    setSimResult({ score, feedback });
    addMeeting({
      companyName: `Treino · ${scenario.label}`,
      contactName: "Simulador IA",
      title: `Simulação de objeção: ${scenario.label}`,
      kind: "Simulação",
      dateLabel: "Hoje",
      timeLabel: "Agora",
      durationMin: 5,
      clientRecordingConsent: false,
      status: "realizada",
      aiScore: score,
      summary: feedback,
    });
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    addMeeting({
      companyName: companyName.trim(),
      contactName: contactName.trim() || "Responsável",
      title: `Conversa de 15 min + Demo — ${companyName.trim()}`,
      kind: "Demonstração",
      dateLabel,
      timeLabel,
      durationMin: 20,
      clientRecordingConsent: consent,
      status: "proxima",
    });
    setShowSchedule(false);
  };

  const upcoming = state.meetings.filter((m) => m.status === "proxima");
  const past = state.meetings.filter((m) => m.status === "realizada");

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Reuniões & Simulador de Objeções</h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
            Treine antes de falar com o empresário e peça correção das suas
            ligações (sempre com autorização explícita do cliente).
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <Link href="/conta/uso" className="rsd-badge rsd-badge-brand">
            Restam {state.quotas.meetingsMinutesLimit - state.quotas.meetingsMinutesUsed} min
          </Link>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() => setShowSchedule(true)}
          >
            <Plus size={15} />
            Agendar reunião
          </button>
        </div>
      </header>

      <div className={styles.controls}>
        <SegmentedTabs
          ariaLabel="Visões de reuniões"
          value={tab}
          onChange={setTab}
          items={[
            { id: "simulador", label: "Simulador de Reunião", meta: 3 },
            { id: "proximas", label: "Próximas", meta: upcoming.length },
            { id: "historico", label: "Histórico & Correções", meta: past.length },
          ]}
        />

        {state.profile.googleCalendarEmail && (
          <span className="rsd-badge rsd-badge-neutral">
            <Calendar size={13} />
            Google Agenda: {state.profile.googleCalendarEmail}
          </span>
        )}
      </div>

      {tab === "simulador" && (
        <div className={styles.simGrid}>
          <aside className="rsd-card" style={{ padding: 16, display: "grid", gap: 8 }}>
            <strong style={{ fontSize: "var(--rsd-fs-apoio)", marginBottom: 4 }}>
              Escolha uma objeção real
            </strong>
            {SIMULATOR_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`${styles.scenarioBtn} ${
                  sc.id === scenario.id ? styles.scenarioBtnActive : ""
                }`}
                onClick={() => {
                  setScenarioId(sc.id);
                  setStudentAnswer("");
                  setSimResult(null);
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "var(--rsd-fs-meta)" }}>
                  {sc.label}
                </div>
              </button>
            ))}
          </aside>

          <section className="rsd-card" style={{ padding: 22 }}>
            <span className="rsd-badge rsd-badge-warn">Empresário diz na reunião:</span>
            <p style={{ fontSize: "1.08rem", fontWeight: 600, marginTop: 10, marginBottom: 16 }}>
              {scenario.clientLine}
            </p>

            <form onSubmit={handleEvaluateSim}>
              <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600, display: "block", marginBottom: 6 }}>
                Como você responderia (com suas palavras)?
              </label>
              <textarea
                className="rsd-textarea"
                rows={4}
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Escreva como falaria na chamada de 15 minutos..."
              />
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <button
                  type="submit"
                  disabled={!studentAnswer.trim()}
                  className="rsd-btn rsd-btn-brand rsd-btn-sm"
                >
                  <Sparkles size={14} />
                  Avaliar minha resposta
                </button>
              </div>
            </form>

            {simResult && (
              <div className={styles.feedbackCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong>Feedback do Simulador</strong>
                  <span className="rsd-badge rsd-badge-brand rsd-mono">
                    Nota: {simResult.score}/100
                  </span>
                </div>
                <p style={{ fontSize: "var(--rsd-fs-meta)", marginBottom: 12 }}>
                  {simResult.feedback}
                </p>
                <div style={{ padding: 12, borderRadius: 12, background: "var(--rsd-superficie)", border: "1px solid var(--rsd-linha)", fontSize: "var(--rsd-fs-meta)" }}>
                  <strong style={{ display: "block", marginBottom: 4, color: "var(--rsd-marca-texto)" }}>
                    Modelo recomendado (linguagem simples):
                  </strong>
                  &ldquo;{scenario.idealAnswer}&rdquo;
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                  {scenario.checklist.map((item) => (
                    <span key={item} className="rsd-badge rsd-badge-neutral">
                      <CheckCircle2 size={12} /> {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === "proximas" && (
        <div style={{ display: "grid", gap: 12 }}>
          {upcoming.length === 0 ? (
            <div className="rsd-card" style={{ padding: 28, textAlign: "center" }}>
              <p style={{ fontWeight: 600 }}>Nenhuma reunião agendada ainda.</p>
              <button
                type="button"
                className="rsd-btn rsd-btn-primary rsd-btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => setShowSchedule(true)}
              >
                Agendar conversa de 15 min
              </button>
            </div>
          ) : (
            upcoming.map((m) => (
              <article key={m.id} className="rsd-card" style={{ padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                    <span className="rsd-badge rsd-badge-brand">{m.kind}</span>
                    <span className="rsd-badge rsd-badge-neutral rsd-mono">
                      {m.dateLabel} · {m.timeLabel} ({m.durationMin} min)
                    </span>
                  </div>
                  <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>{m.title}</h2>
                  <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                    {m.companyName} · Contato: {m.contactName}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {m.dealId && (
                    <Link href={`/vender/crm/${m.dealId}`} className="rsd-btn rsd-btn-outline rsd-btn-sm">
                      Abrir ficha no CRM
                    </Link>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {tab === "historico" && (
        <div style={{ display: "grid", gap: 14 }}>
          {past.map((m) => (
            <article key={m.id} className="rsd-card" style={{ padding: 22, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                    <span className="rsd-badge rsd-badge-brand">{m.kind}</span>
                    <span className="rsd-badge rsd-badge-neutral">
                      {m.dateLabel} · {m.durationMin} min
                    </span>
                    {m.clientRecordingConsent && (
                      <span className="rsd-badge rsd-badge-neutral">
                        <ShieldCheck size={12} /> Gravação autorizada pelo cliente
                      </span>
                    )}
                  </div>
                  <h2 style={{ fontSize: "1.06rem", fontWeight: 700 }}>{m.title}</h2>
                </div>
                {m.aiScore !== undefined && (
                  <span className="rsd-badge rsd-badge-brand rsd-mono" style={{ height: "fit-content", fontSize: "0.85rem" }}>
                    Avaliação: {m.aiScore}/100
                  </span>
                )}
              </div>

              {m.summary && (
                <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
                  {m.summary}
                </p>
              )}

              {m.pains && m.pains.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                  <div style={{ padding: 12, borderRadius: 12, background: "var(--rsd-canvas)" }}>
                    <strong style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                      DORES PERCEBIDAS
                    </strong>
                    <ul style={{ marginTop: 6, display: "grid", gap: 4, fontSize: "var(--rsd-fs-meta)" }}>
                      {m.pains.map((p) => (
                        <li key={p}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                  {m.nextSteps && (
                    <div style={{ padding: 12, borderRadius: 12, background: "var(--rsd-marca-nevoa)" }}>
                      <strong style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-marca-texto)" }}>
                        PRÓXIMOS PASSOS
                      </strong>
                      <ul style={{ marginTop: 6, display: "grid", gap: 4, fontSize: "var(--rsd-fs-meta)" }}>
                        {m.nextSteps.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {showSchedule && (
        <div
          className={styles.modalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSchedule(false);
          }}
        >
          <form onSubmit={handleSchedule} className={styles.modal}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <strong>Agendar conversa de 15 min</strong>
              <button type="button" onClick={() => setShowSchedule(false)}>
                <X size={19} />
              </button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <input
                type="text"
                required
                className="rsd-input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Nome do negócio *"
              />
              <input
                type="text"
                className="rsd-input"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nome do responsável"
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input
                  type="text"
                  className="rsd-input"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                />
                <input
                  type="text"
                  className="rsd-input"
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                />
              </div>

              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: 12,
                  borderRadius: 12,
                  background: "var(--rsd-atencao-bg)",
                  border: "1px solid var(--rsd-atencao-borda)",
                  fontSize: "var(--rsd-fs-micro)",
                  color: "var(--rsd-atencao)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  style={{ marginTop: 2 }}
                />
                <span>
                  <Mic size={12} style={{ display: "inline", marginRight: 4 }} />
                  Se eu gravar para correção na mentoria, confirmo que pedirei
                  autorização explícita ao empresário antes de iniciar a gravação.
                </span>
              </label>

              <button type="submit" className="rsd-btn rsd-btn-brand">
                Confirmar agendamento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
