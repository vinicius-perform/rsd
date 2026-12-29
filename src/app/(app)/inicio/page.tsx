"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Globe,
  Pause,
  Play,
  Target,
} from "lucide-react";
import { CAIXA_RAPIDO_LESSONS, COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { LiveClock } from "@/components/ui/LiveClock";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./inicio.module.css";

type VideoTabId = "boas-vindas" | "como-usar" | "plano-1h";

const VIDEO_CONTENT: Record<
  VideoTabId,
  {
    badge: string;
    title: string;
    desc: string;
    duration: string;
    progressDemo: number;
  }
> = {
  "boas-vindas": {
    badge: "Orientação inicial · Turma Piloto",
    title: "Do zero ao seu primeiro cliente de IA em 8 semanas",
    desc: "Por que você não precisa saber programar nem ter 25 soluções: comece com 3 agentes validados e venda em paralelo desde a Semana 1.",
    duration: "12:40",
    progressDemo: 28,
  },
  "como-usar": {
    badge: "Tour da plataforma",
    title: "Como navegar entre Trilha, 3 Agentes e Lista dos 20",
    desc: "Veja como cada tela alimenta a seguinte: do negócio do bairro à demonstração no WhatsApp, proposta rastreada e primeiro contrato.",
    duration: "08:15",
    progressDemo: 54,
  },
  "plano-1h": {
    badge: "Rotina 6x1",
    title: "Como executar em 1 hora por noite sem travar",
    desc: "20 min de aula prática + 20 min montando/testando + 15 min em 1 conversa curta de escuta no bairro.",
    duration: "06:30",
    progressDemo: 80,
  },
};

export default function InicioPage() {
  const { state, toggleDailyTask } = usePlatform();
  const [videoTab, setVideoTab] = useState<VideoTabId>("boas-vindas");
  const [playing, setPlaying] = useState(false);
  const [dateStr, setDateStr] = useState("Segunda-feira, 28 de dezembro");

  const allLessons = COURSE_MODULES.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const pctLessons = Math.round(
    (completedCount / Math.max(1, allLessons.length)) * 100
  );
  const nextLesson =
    allLessons.find((l) => !state.completedLessonIds.includes(l.id)) ??
    allLessons[0];

  const caixaDoneCount = CAIXA_RAPIDO_LESSONS.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const nextCaixaLesson =
    CAIXA_RAPIDO_LESSONS.find(
      (l) => !state.completedLessonIds.includes(l.id)
    ) ?? CAIXA_RAPIDO_LESSONS[0];

  const doneToday = state.dailyTasks.filter((t) => t.completed).length;
  const totalTodayMin = state.dailyTasks.reduce(
    (sum, t) => sum + t.durationMin,
    0
  );

  const activeVideo = VIDEO_CONTENT[videoTab];

  return (
    <div className={styles.wrap}>
      <div className={styles.topBar}>
        <span className="rsd-badge rsd-badge-brand">
          <Target size={13} />
          Meta da jornada: Primeiro cliente fechado
        </span>
      </div>

      <div className={styles.mosaic}>
        {/* Card de Vídeo */}
        <section
          className={`rsd-card ${styles.videoCard}`}
          data-tour="video-painel"
        >
          <div className={styles.videoTop}>
            <SegmentedTabs
              ariaLabel="Vídeos de orientação"
              value={videoTab}
              onChange={(id) => {
                setVideoTab(id);
                setPlaying(false);
              }}
              items={[
                { id: "boas-vindas", label: "Boas-vindas", meta: "12:40" },
                { id: "como-usar", label: "Como usar", meta: "08:15" },
                { id: "plano-1h", label: "Plano 1h/dia", meta: "06:30" },
              ]}
            />
          </div>

          <div key={videoTab} className={styles.stage}>
            <div className={styles.stageBadgeRow}>
              <span className={styles.stageChip}>{activeVideo.badge}</span>
              <span className={styles.stageChip}>
                <Clock size={12} /> {activeVideo.duration}
              </span>
            </div>

            <div className={styles.playCenter}>
              <button
                type="button"
                className={styles.playBtn}
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
              >
                {playing ? (
                  <Pause size={26} fill="currentColor" />
                ) : (
                  <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
                )}
              </button>
              <h2 className={styles.stageTitle}>{activeVideo.title}</h2>
              <p className={styles.stageDesc}>{activeVideo.desc}</p>
            </div>

            <div className={styles.playerBar}>
              <span>{playing ? "Reproduzindo" : "Pronto"}</span>
              <div className={styles.scrubber}>
                <div
                  className={styles.scrubberFill}
                  style={{
                    width: `${playing ? Math.min(96, activeVideo.progressDemo + 18) : activeVideo.progressDemo}%`,
                  }}
                />
              </div>
              <span>{activeVideo.duration}</span>
            </div>
          </div>
        </section>

        {/* Card Boas-vindas */}
        <section className={`rsd-card-nevoa ${styles.boasCard}`}>
          <div className={styles.boasTop}>
            <div>
              <div className={styles.dateText}>{dateStr}</div>
              <div className={styles.tzRow}>
                <Globe size={13} />
                <span>{state.profile.timezoneLabel}</span>
                <Link
                  href="/conta#fuso"
                  className={styles.tzLink}
                  data-gesto="link"
                >
                  Mudar fuso
                </Link>
              </div>
            </div>
            <LiveClock
              timezone={state.profile.timezone}
              onDateChange={setDateStr}
            />
          </div>

          <h1 className={styles.boasHeading}>
            Boas-vindas,
            <span className={styles.boasName}>{state.profile.firstName}</span>
          </h1>
        </section>

        {/* Card Sua 1 hora de hoje */}
        <section
          className={`rsd-card ${styles.oneHourCard}`}
          data-tour="rotina-1h"
        >
          <div className={styles.cardHeadRow}>
            <div>
              <div className={styles.cardEyebrow}>Rotina 6x1 · {totalTodayMin} min</div>
              <h2 className={styles.cardTitle}>Sua 1 hora de hoje</h2>
            </div>
            <span className="rsd-badge rsd-badge-brand rsd-mono">
              {doneToday}/{state.dailyTasks.length} feitas
            </span>
          </div>

          <div className={styles.taskList}>
            {state.dailyTasks.map((task) => (
              <div
                key={task.id}
                className={`${styles.taskItem} ${
                  task.completed ? styles.taskItemDone : ""
                }`}
              >
                <button
                  type="button"
                  className={styles.taskCheck}
                  onClick={() => toggleDailyTask(task.id)}
                >
                  <span
                    className={`${styles.checkCircle} ${
                      task.completed ? styles.checkCircleDone : ""
                    }`}
                  >
                    {task.completed && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span>
                    <span className={styles.taskTitle}>{task.title}</span>
                    <span className={styles.taskMeta} style={{ display: "block" }}>
                      {task.durationMin} min ·{" "}
                      {task.category === "aula"
                        ? "Aula"
                        : task.category === "pratica"
                          ? "Prática"
                          : "Venda na Semana 1"}
                    </span>
                  </span>
                </button>

                <Link
                  href={task.href}
                  className="rsd-btn rsd-btn-ghost rsd-btn-sm"
                  data-gesto="linha"
                >
                  Abrir
                  <span data-seta>
                    <ArrowRight size={14} />
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Termômetro do Caixa Rápido */}
        <section
          className={`rsd-card ${styles.thermoCard}`}
          data-tour="termometro"
        >
          <div className={styles.cardHeadRow} style={{ marginBottom: 4 }}>
            <div>
              <div className={styles.cardEyebrow}>Progresso real</div>
              <h2 className={styles.cardTitle}>Caixa Rápido · 6 Aulas</h2>
            </div>
          </div>

          <div className={styles.milestones}>
            {CAIXA_RAPIDO_LESSONS.map((lesson) => {
              const done = state.completedLessonIds.includes(lesson.id);
              return (
                <Link
                  key={lesson.id}
                  href={`/caixa-rapido/aula/${lesson.id}`}
                  className={`${styles.msItem} ${done ? styles.msDone : ""}`}
                >
                  <div className={styles.msVal}>
                    {done ? "✓" : `0${lesson.number}`}
                  </div>
                  <span className={styles.msLabel}>
                    Aula {lesson.number}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Card Próximo Passo */}
        <Link
          href={`/caixa-rapido/aula/${nextCaixaLesson.id}`}
          className={`rsd-card ${styles.passoCard}`}
          data-gesto="cartao"
        >
          <span className={styles.cardEyebrow}>
            Caixa Rápido · {caixaDoneCount}/{CAIXA_RAPIDO_LESSONS.length} aulas
          </span>
          <div className={styles.passoTitle}>
            Aula {nextCaixaLesson.number}: {nextCaixaLesson.title}
          </div>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
            {nextCaixaLesson.subtitle}
          </p>
          <div>
            <span className="rsd-btn rsd-btn-primary rsd-btn-sm">
              Abrir Caixa Rápido
              <span data-seta>
                <ArrowRight size={15} />
              </span>
            </span>
          </div>
        </Link>

        {/* Card Hoje (Aulas do Caixa Rápido) */}
        <section
          className={`rsd-card ${styles.hojeCard}`}
          data-tour="hoje-vendas"
        >
          <div className={styles.cardHeadRow}>
            <h2 className={styles.cardTitle}>Caixa Rápido</h2>
            <Link
              href="/caixa-rapido"
              className={styles.tzLink}
              style={{ fontSize: "var(--rsd-fs-micro)" }}
              data-gesto="link"
            >
              Ver todas as aulas
            </Link>
          </div>

          <div style={{ display: "grid", gap: 4 }}>
            {CAIXA_RAPIDO_LESSONS.slice(0, 3).map((lesson) => (
              <Link
                key={lesson.id}
                href={`/caixa-rapido/aula/${lesson.id}`}
                className={styles.overdueRow}
                data-gesto="linha"
              >
                <span className={styles.overdueDate}>0{lesson.number}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className={styles.overdueTitle}>
                    {lesson.title}
                    {lesson.instructor ? ` (${lesson.instructor})` : ""}
                  </div>
                  <div className={styles.overdueSub}>{lesson.subtitle}</div>
                </div>
                <span data-seta style={{ color: "var(--rsd-tinta-3)" }}>
                  <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Card de Progresso do Curso */}
        <Link
          href={`/trilha/modulos/${nextLesson.moduleSlug}/aula/${nextLesson.id}`}
          className={`rsd-card ${styles.courseCard}`}
          data-gesto="cartao"
        >
          <div>
            <div className={styles.cardEyebrow}>Formação prática</div>
            <div className={styles.cardTitle}>Trilha 8 Semanas</div>
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "var(--rsd-fs-meta)",
                color: "var(--rsd-tinta-2)",
              }}
            >
              <span>
                {completedCount} de {allLessons.length} aulas concluídas
              </span>
              <span className="rsd-mono">{pctLessons}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${Math.max(6, pctLessons)}%` }}
              />
            </div>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--rsd-marca-texto)",
              fontWeight: 600,
              fontSize: "var(--rsd-fs-meta)",
            }}
          >
            Continuar aula
            <span data-seta>
              <ArrowRight size={15} />
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
