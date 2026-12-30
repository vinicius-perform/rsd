"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Calendar, Pause, Play } from "lucide-react";
import { BarraProgresso, Botao, Card } from "@/components/ds";
import { CAIXA_RAPIDO_LESSONS, COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./inicio.module.css";

const DEMO_VIDEO_THUMB = "/videos/mt.webp";

type OrientationVideoId = "boas-vindas" | "como-usar";
type HeroStage = "proxima" | OrientationVideoId;

const ORIENTATION_VIDEOS: Record<
  OrientationVideoId,
  {
    eyebrow: string;
    title: string;
    desc: string;
    duration: string;
    progressDemo: number;
  }
> = {
  "boas-vindas": {
    eyebrow: "Orientação inicial · 12:40",
    title: "Boas-vindas",
    desc: "Entenda como a plataforma RSD organiza Caixa Rápido, Aprendizado e Agentes prontos para o seu dia a dia.",
    duration: "12:40",
    progressDemo: 28,
  },
  "como-usar": {
    eyebrow: "Tour da plataforma · 08:15",
    title: "Como usar a plataforma",
    desc: "Veja como acompanhar aulas, testar agentes prontos e participar dos encontros.",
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
  const [stage, setStage] = useState<HeroStage>("proxima");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setDateLabel(formatDatePtBr(state.profile.timezone));
  }, [state.profile.timezone]);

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

  const toggleOrientationVideo = (id: OrientationVideoId) => {
    setPlaying(false);
    setStage((current) => (current === id ? "proxima" : id));
  };

  const activeOrientation =
    stage === "proxima" ? null : ORIENTATION_VIDEOS[stage];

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
        <section className={styles.hero} aria-live="polite">
          <div className={styles.heroMediaWrap} aria-hidden="true">
            <Image
              src={DEMO_VIDEO_THUMB}
              alt=""
              fill
              sizes="(max-width: 1180px) 100vw, 960px"
              className={styles.heroMedia}
              priority
            />
          </div>

          {activeOrientation ? (
            <div key={stage} className={styles.heroContent}>
              <span className={styles.heroEyebrow}>
                {activeOrientation.eyebrow}
              </span>
              <h2 className={styles.heroTitle}>{activeOrientation.title}</h2>
              <p className={styles.heroDesc}>{activeOrientation.desc}</p>

              <div className={styles.heroActions}>
                <Botao
                  variant="lime"
                  onClick={() => setPlaying((p) => !p)}
                >
                  {playing ? (
                    <Pause
                      size={17}
                      fill="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      size={17}
                      fill="currentColor"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <span>{playing ? "Pausar vídeo" : "Assistir vídeo"}</span>
                </Botao>
              </div>

              {playing && (
                <div className={styles.heroPlayerBar}>
                  <span>Reproduzindo</span>
                  <div className={styles.heroScrubber}>
                    <div
                      className={styles.heroScrubberFill}
                      style={{
                        width: `${Math.min(96, activeOrientation.progressDemo + 18)}%`,
                      }}
                    />
                  </div>
                  <span className={styles.heroDuration}>
                    {activeOrientation.duration}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div key="proxima" className={styles.heroContent}>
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
          )}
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
            <b>Aprendizado</b>
            <em>
              {metrics.trilhaDone} de {metrics.trilhaTotal} aulas
            </em>
            <BarraProgresso
              valor={metrics.trilhaPct}
              className={styles.camBar}
              ariaLabel="Progresso em Aprendizado"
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
          className={`${styles.mini} ${
            stage === "boas-vindas" ? styles.miniActive : ""
          }`}
          aria-pressed={stage === "boas-vindas"}
          onClick={() => toggleOrientationVideo("boas-vindas")}
        >
          <span className={`${styles.th} ${styles.thVideo}`} aria-hidden="true">
            <Image
              src={DEMO_VIDEO_THUMB}
              alt=""
              fill
              sizes="120px"
              className={styles.thImg}
            />
            <span className={styles.thPlay}>
              <Play size={11} fill="currentColor" strokeWidth={1.75} />
            </span>
          </span>
          <span className={styles.miniText}>
            <b>Boas-vindas</b>
            <em>{ORIENTATION_VIDEOS["boas-vindas"].duration}</em>
          </span>
        </button>

        <button
          type="button"
          className={`${styles.mini} ${
            stage === "como-usar" ? styles.miniActive : ""
          }`}
          aria-pressed={stage === "como-usar"}
          onClick={() => toggleOrientationVideo("como-usar")}
        >
          <span className={`${styles.th} ${styles.thVideo}`} aria-hidden="true">
            <Image
              src={DEMO_VIDEO_THUMB}
              alt=""
              fill
              sizes="120px"
              className={styles.thImg}
            />
            <span className={styles.thPlay}>
              <Play size={11} fill="currentColor" strokeWidth={1.75} />
            </span>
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
    </div>
  );
}
