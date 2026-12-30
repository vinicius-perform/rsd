"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Calendar, Pause, Play, X } from "lucide-react";
import { BarraProgresso, Botao, Card, MarcaD } from "@/components/ds";
import { CAIXA_RAPIDO_LESSONS, COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./inicio.module.css";

type OrientationVideoId = "boas-vindas" | "como-usar";

const ORIENTATION_VIDEOS: Record<
  OrientationVideoId,
  {
    title: string;
    desc: string;
    duration: string;
    progressDemo: number;
  }
> = {
  "boas-vindas": {
    title: "Boas-vindas",
    desc: "Entenda como a plataforma RSD organiza Caixa Rápido, Trilha e Agentes prontos para o seu dia a dia.",
    duration: "12:40",
    progressDemo: 28,
  },
  "como-usar": {
    title: "Como usar a plataforma",
    desc: "Veja como acompanhar aulas, testar agentes prontos, tirar dúvidas no Mentor IA e participar dos encontros.",
    duration: "08:15",
    progressDemo: 54,
  },
};

function formatDatePtBr(timezone: string): string {
  try {
    const raw = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: timezone || "America/Sao_Paulo",
    }).format(new Date());
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  } catch {
    const raw = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
}

export default function InicioPage() {
  const { state } = usePlatform();
  const [dateLabel, setDateLabel] = useState<string>(() =>
    formatDatePtBr("America/Sao_Paulo")
  );
  const [activeVideoId, setActiveVideoId] =
    useState<OrientationVideoId | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setDateLabel(formatDatePtBr(state.profile.timezone));
  }, [state.profile.timezone]);

  useEffect(() => {
    if (!activeVideoId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveVideoId(null);
        setPlaying(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeVideoId]);

  const metrics = useMemo(() => {
    const completedSet = new Set(state.completedLessonIds);

    const caixaTotal = CAIXA_RAPIDO_LESSONS.length;
    const caixaDone = CAIXA_RAPIDO_LESSONS.filter((l) =>
      completedSet.has(l.id)
    ).length;
    const caixaPct = caixaTotal
      ? Math.round((caixaDone / caixaTotal) * 100)
      : 0;

    const nextIdx = CAIXA_RAPIDO_LESSONS.findIndex(
      (l) => !completedSet.has(l.id)
    );
    const allCaixaDone = nextIdx === -1;
    const targetIdx = allCaixaDone ? 0 : nextIdx;
    const nextCaixaLesson = CAIXA_RAPIDO_LESSONS[targetIdx];

    const trilhaLessons = COURSE_MODULES.flatMap((m) => m.lessons);
    const trilhaTotal = trilhaLessons.length;
    const trilhaDone = trilhaLessons.filter((l) =>
      completedSet.has(l.id)
    ).length;
    const trilhaPct = trilhaTotal
      ? Math.round((trilhaDone / trilhaTotal) * 100)
      : 0;

    const planosCount = state.studioProjects.length;
    const openSessions = state.mentorshipSessions.filter(
      (s) => s.status === "aberta"
    ).length;
    const checkins = state.quotas.mentorshipCheckinsRemaining;

    return {
      caixaTotal,
      caixaDone,
      caixaPct,
      allCaixaDone,
      targetIdx,
      nextCaixaLesson,
      trilhaTotal,
      trilhaDone,
      trilhaPct,
      planosCount,
      openSessions,
      checkins,
    };
  }, [
    state.completedLessonIds,
    state.studioProjects.length,
    state.mentorshipSessions,
    state.quotas.mentorshipCheckinsRemaining,
  ]);

  const activeVideo = activeVideoId ? ORIENTATION_VIDEOS[activeVideoId] : null;

  const openVideo = (id: OrientationVideoId) => {
    setActiveVideoId(id);
    setPlaying(false);
  };

  const closeVideo = () => {
    setActiveVideoId(null);
    setPlaying(false);
  };

  const planosLabel =
    metrics.planosCount === 1
      ? "1 plano criado"
      : `${metrics.planosCount} planos criados`;

  const encontrosTitle =
    metrics.openSessions === 1
      ? "1 encontro aberto"
      : `${metrics.openSessions} encontros abertos`;

  const checkinsLabel =
    metrics.checkins === 1
      ? "Você tem 1 check-in"
      : `Você tem ${metrics.checkins} check-ins`;

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Boas-vindas, {state.profile.firstName}</h1>
          <p suppressHydrationWarning>{dateLabel}</p>
        </div>
      </header>

      <div className={styles.gPainel}>
        <section className={styles.hero}>
          <MarcaD variant="hero" />
          <div className={styles.heroContent}>
            <span className={styles.heroEyebrow}>
              {metrics.allCaixaDone
                ? `Caixa Rápido, ${metrics.caixaTotal} de ${metrics.caixaTotal} concluídas`
                : `Caixa Rápido, aula ${metrics.targetIdx + 1} de ${metrics.caixaTotal}`}
            </span>
            <h2 className={styles.heroTitle}>
              {metrics.nextCaixaLesson.title}
            </h2>
            <p className={styles.heroDesc}>
              {metrics.nextCaixaLesson.subtitle}
            </p>
            <Botao
              variant="lime"
              href={`/caixa-rapido/aula/${metrics.nextCaixaLesson.id}`}
            >
              <Play
                size={17}
                fill="currentColor"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>
                {metrics.allCaixaDone ? "Revisar aula" : "Assistir aula"}
              </span>
            </Botao>
          </div>
        </section>

        <Card className={styles.cam}>
          <h3>Seu caminho</h3>

          <Link href="/caixa-rapido" className={styles.camRow}>
            <b>Caixa Rápido</b>
            <em>
              {metrics.caixaDone} de {metrics.caixaTotal} aulas
            </em>
            <BarraProgresso
              valor={metrics.caixaPct}
              className={styles.camBar}
              ariaLabel="Progresso no Caixa Rápido"
            />
          </Link>

          <Link href="/trilha/inicio" className={styles.camRow}>
            <b>Trilha</b>
            <em>
              {metrics.trilhaDone} de {metrics.trilhaTotal} aulas
            </em>
            <BarraProgresso
              valor={metrics.trilhaPct}
              className={styles.camBar}
              ariaLabel="Progresso na Trilha"
            />
          </Link>

          <Link href="/agentes/inicio" className={styles.camRow}>
            <b>Agentes</b>
            <em>{planosLabel}</em>
          </Link>
        </Card>
      </div>

      <div className={styles.g3}>
        <button
          type="button"
          className={styles.mini}
          onClick={() => openVideo("boas-vindas")}
        >
          <span className={styles.th} aria-hidden="true">
            <Play size={20} fill="currentColor" strokeWidth={1.75} />
          </span>
          <span className={styles.miniText}>
            <b>Boas-vindas</b>
            <em>{ORIENTATION_VIDEOS["boas-vindas"].duration}</em>
          </span>
        </button>

        <button
          type="button"
          className={styles.mini}
          onClick={() => openVideo("como-usar")}
        >
          <span className={styles.th} aria-hidden="true">
            <Play size={20} fill="currentColor" strokeWidth={1.75} />
          </span>
          <span className={styles.miniText}>
            <b>Como usar a plataforma</b>
            <em>{ORIENTATION_VIDEOS["como-usar"].duration}</em>
          </span>
        </button>

        <Link href="/trilha/encontros" className={styles.mini}>
          <span className={`${styles.th} ${styles.thCl}`} aria-hidden="true">
            <Calendar size={22} strokeWidth={1.75} />
          </span>
          <span className={styles.miniText}>
            <b>{encontrosTitle}</b>
            <em>{checkinsLabel}</em>
          </span>
          <ArrowRight
            size={18}
            strokeWidth={1.75}
            className={styles.miniArrow}
            aria-hidden="true"
          />
        </Link>
      </div>

      {activeVideo && (
        <div
          className={styles.modalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeVideo();
          }}
        >
          <div
            className={styles.modalDialog}
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>{activeVideo.title}</h2>
                <p className={styles.modalDesc}>{activeVideo.desc}</p>
              </div>
              <Botao
                variant="icon"
                onClick={closeVideo}
                aria-label="Fechar vídeo"
              >
                <X size={18} strokeWidth={1.75} />
              </Botao>
            </div>

            <div className={styles.modalStage}>
              <div className={styles.modalStageTop}>
                <span>Orientação RSD</span>
                <span className={styles.modalDuration}>
                  {activeVideo.duration}
                </span>
              </div>

              <button
                type="button"
                className={styles.modalPlayBtn}
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
              >
                {playing ? (
                  <Pause size={26} fill="currentColor" strokeWidth={1.75} />
                ) : (
                  <Play size={26} fill="currentColor" strokeWidth={1.75} />
                )}
              </button>

              <div className={styles.modalBar}>
                <span>{playing ? "Reproduzindo" : "Pronto para assistir"}</span>
                <div className={styles.modalScrubber}>
                  <div
                    className={styles.modalScrubberFill}
                    style={{
                      width: `${playing ? Math.min(96, activeVideo.progressDemo + 18) : activeVideo.progressDemo}%`,
                    }}
                  />
                </div>
                <span className={styles.modalDuration}>
                  {activeVideo.duration}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
