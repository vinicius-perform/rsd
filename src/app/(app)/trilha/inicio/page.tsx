"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { Check, ChevronRight, Play } from "lucide-react";
import { BarraProgresso, Botao } from "@/components/ds";
import { COURSE_MODULES } from "@/lib/data/seed";
import type { CourseModule } from "@/lib/data/types";

type CourseLesson = CourseModule["lessons"][number];
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./trilha-inicio.module.css";

type CoverTone = "mod3" | "mod4" | "mod5" | "mod6";

interface AprendizadoSlot {
  displayNumber: number;
  displayTitle: string;
  displayDesc?: string;
  courseSlug: string | null;
  featured?: boolean;
  photoSrc?: string;
  photoAlt?: string;
  coverTone?: CoverTone;
}

const APRENDIZADO_SLOTS: AprendizadoSlot[] = [
  {
    displayNumber: 1,
    displayTitle: "Entenda IA de\u00A0verdade",
    displayDesc: "Do que é uma IA até criar os seus próprios agentes.",
    courseSlug: "base-de-ia",
    featured: true,
    photoSrc: "/especialistas/especialista-ia.webp",
    photoAlt: "Especialista do módulo Entenda IA de verdade",
  },
  {
    displayNumber: 2,
    displayTitle: "Tráfego pago com\u00A0IA",
    displayDesc: "Crie anúncios, suba campanhas e ache os criativos campeões.",
    courseSlug: null,
    featured: true,
    photoSrc: "/especialistas/especialista-trafego.webp",
    photoAlt: "Especialista do módulo Tráfego pago com IA",
  },
  {
    displayNumber: 3,
    displayTitle: "Monte seus agentes",
    courseSlug: "implementacao-agentes",
    photoSrc: "/especialistas/especialista-agentes.webp",
    photoAlt: "Especialista do módulo Monte seus agentes",
    coverTone: "mod3",
  },
  {
    displayNumber: 4,
    displayTitle: "Sua primeira venda",
    courseSlug: "primeira-venda",
    photoSrc: "/especialistas/especialista-vendas.webp",
    photoAlt: "Especialista do módulo Sua primeira venda",
    coverTone: "mod4",
  },
  {
    displayNumber: 5,
    displayTitle: "WhatsApp com IA",
    courseSlug: null,
    photoSrc: "/especialistas/especialista-whatsapp.webp",
    photoAlt: "Especialista do módulo WhatsApp com IA",
    coverTone: "mod5",
  },
  {
    displayNumber: 6,
    displayTitle: "Imagem e vídeo com IA",
    courseSlug: null,
    photoSrc: "/especialistas/especialista-imagem-video.webp",
    photoAlt: "Especialista do módulo Imagem e vídeo com IA",
    coverTone: "mod6",
  },
];

const SILHOUETTE_PATH =
  "M200 40c52 0 84 38 84 92 0 40-16 76-40 96v34c0 14 10 22 26 28l64 24c38 14 58 44 62 92l6 74H-2l6-74c4-48 24-78 62-92l64-24c16-6 26-14 26-28v-34c-24-20-40-56-40-96 0-54 32-92 84-92Z";

const COVER_STYLES: Record<
  CoverTone,
  { bgClass: string; silFill: string }
> = {
  mod3: { bgClass: styles.imMod3, silFill: "var(--rsd-ap-sil-escuro)" },
  mod4: { bgClass: styles.imMod4, silFill: "var(--rsd-ap-sil-claro)" },
  mod5: { bgClass: styles.imMod5, silFill: "var(--rsd-ap-sil-lime)" },
  mod6: { bgClass: styles.imMod6, silFill: "var(--rsd-ap-sil-grafite)" },
};

function SpecialistSilhouette({ fill }: { fill: string }) {
  return (
    <div className={styles.silWrap} aria-hidden="true">
      <svg
        className={styles.silSvg}
        viewBox="0 0 400 480"
        preserveAspectRatio="xMidYMax meet"
      >
        <path fill={fill} d={SILHOUETTE_PATH} />
      </svg>
    </div>
  );
}

interface ResolvedModule extends AprendizadoSlot {
  lessons: CourseLesson[];
  doneCount: number;
  firstUncompletedLesson: CourseLesson | null;
  firstUncompletedIndex: number;
}

export default function AprendizadoPage() {
  const { state } = usePlatform();

  const {
    featuredModules,
    upcomingModules,
    upcomingReadyCount,
    totalLessons,
    doneLessons,
    pct,
    primaryFeaturedNumber,
  } = useMemo(() => {
    const completedSet = new Set(state.completedLessonIds);
    const bySlug = new Map(COURSE_MODULES.map((m) => [m.slug, m]));

    const resolved: ResolvedModule[] = APRENDIZADO_SLOTS.map((slot) => {
      const realMod = slot.courseSlug ? bySlug.get(slot.courseSlug) : undefined;
      const lessons = realMod?.lessons ?? [];
      const doneCount = lessons.filter((l) => completedSet.has(l.id)).length;
      const firstUncompletedIndex = lessons.findIndex(
        (l) => !completedSet.has(l.id)
      );
      const firstUncompletedLesson =
        firstUncompletedIndex >= 0
          ? lessons[firstUncompletedIndex]
          : (lessons[0] ?? null);

      return {
        ...slot,
        lessons,
        doneCount,
        firstUncompletedLesson,
        firstUncompletedIndex,
      };
    });

    // Só módulos que já possuem aulas entram na contagem de progresso
    const activeLessons = resolved.flatMap((m) => m.lessons);
    const total = activeLessons.length;
    const done = activeLessons.filter((l) => completedSet.has(l.id)).length;
    const percent = total ? Math.round((done / total) * 100) : 0;

    const featured = resolved.filter((m) => m.featured);
    const upcoming = resolved.filter((m) => !m.featured);
    const readyUpcoming = upcoming.filter((m) => m.lessons.length > 0).length;

    // Define qual card em destaque recebe o único botão verde da tela
    const firstWithPending = featured.find(
      (m) => m.lessons.length > 0 && m.doneCount < m.lessons.length
    );
    const firstWithLessons = featured.find((m) => m.lessons.length > 0);
    const primaryNum =
      firstWithPending?.displayNumber ??
      firstWithLessons?.displayNumber ??
      null;

    return {
      featuredModules: featured,
      upcomingModules: upcoming,
      upcomingReadyCount: readyUpcoming,
      totalLessons: total,
      doneLessons: done,
      pct: percent,
      primaryFeaturedNumber: primaryNum,
    };
  }, [state.completedLessonIds]);

  const completedSet = useMemo(
    () => new Set(state.completedLessonIds),
    [state.completedLessonIds]
  );

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Aprendizado</h1>
          <p>
            Aqui você aprende a fundo, do básico ao avançado e no seu ritmo.
          </p>
        </div>

        <div className={styles.pg}>
          <b className={styles.pgNum}>{pct}%</b>
          <span className={styles.pgInfo}>
            {doneLessons} de {totalLessons}{" "}
            {totalLessons === 1 ? "aula" : "aulas"}
            <BarraProgresso
              valor={pct}
              className={styles.pgBar}
              ariaLabel="Progresso em Aprendizado"
            />
          </span>
        </div>
      </header>

      {/* 2 módulos de destaque */}
      <div className={styles.dd}>
        {featuredModules.map((mod) => {
          const hasLessons = mod.lessons.length > 0;
          const totalInMod = mod.lessons.length;
          const allDoneInMod = hasLessons && mod.doneCount === totalInMod;
          const isPrimary = mod.displayNumber === primaryFeaturedNumber;

          const statusLabel = !hasLessons
            ? "Em breve"
            : mod.doneCount === 0
              ? "Não iniciado"
              : allDoneInMod
                ? "Concluído"
                : `${mod.doneCount} de ${totalInMod} aulas`;

          const targetLesson = mod.firstUncompletedLesson;
          const targetHref =
            targetLesson && mod.courseSlug
              ? `/trilha/modulos/${mod.courseSlug}/aula/${targetLesson.id}`
              : "/trilha/inicio";

          const ctaLabel = !hasLessons
            ? "Em breve"
            : mod.doneCount === 0
              ? "Começar módulo"
              : allDoneInMod
                ? "Revisar módulo"
                : `Continuar aula ${mod.firstUncompletedIndex + 1}`;

          const ctaMetaLabel = !hasLessons
            ? "Status"
            : mod.doneCount === 0
              ? "Primeira aula"
              : allDoneInMod
                ? "Módulo concluído"
                : "Você parou em";

          return (
            <section key={mod.displayNumber} className={styles.cd}>
              <div className={styles.fot}>
                <div className={styles.ft2}>
                  {mod.photoSrc ? (
                    <Image
                      src={mod.photoSrc}
                      alt={mod.photoAlt ?? mod.displayTitle}
                      fill
                      sizes="(max-width: 820px) 92vw, (max-width: 1180px) 46vw, 320px"
                      priority={mod.displayNumber === 1}
                      className={styles.photo}
                    />
                  ) : (
                    <SpecialistSilhouette fill="var(--rsd-ap-sil-escuro)" />
                  )}
                </div>
                <b className={styles.tr} aria-hidden="true" />
              </div>

              <div className={styles.cx}>
                <div className={styles.mm}>
                  <span>Módulo {mod.displayNumber}</span>
                  <em className={styles.statusPill}>{statusLabel}</em>
                </div>

                <h2>{mod.displayTitle}</h2>
                {mod.displayDesc && (
                  <p className={styles.cxDesc}>{mod.displayDesc}</p>
                )}

                <div className={styles.au}>
                  <small className={styles.smallLabel}>Aulas do módulo</small>

                  {hasLessons ? (
                    <ol className={styles.lessonList}>
                      {mod.lessons.map((lesson) => {
                        const isDone = completedSet.has(lesson.id);
                        const isCurrent =
                          !isDone && targetLesson?.id === lesson.id;
                        const lessonHref = `/trilha/modulos/${lesson.moduleSlug}/aula/${lesson.id}`;

                        return (
                          <li
                            key={lesson.id}
                            className={
                              isDone
                                ? styles.lessonOk
                                : isCurrent
                                  ? styles.lessonOn
                                  : undefined
                            }
                          >
                            <Link
                              href={lessonHref}
                              className={styles.lessonLink}
                              title={lesson.title}
                            >
                              <span
                                className={styles.lessonIcon}
                                aria-hidden="true"
                              >
                                {isDone ? (
                                  <Check size={13} strokeWidth={2.2} />
                                ) : isCurrent ? (
                                  <Play
                                    size={11}
                                    fill="currentColor"
                                    strokeWidth={1.75}
                                  />
                                ) : null}
                              </span>
                              <span className={styles.lessonTitle}>
                                {lesson.title}
                              </span>
                              <ChevronRight
                                size={17}
                                strokeWidth={1.75}
                                className={styles.lessonChevron}
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <div className={styles.soonBox}>
                      <strong>Aulas em preparação</strong>
                      <span>
                        Este módulo fica disponível assim que as aulas forem
                        publicadas.
                      </span>
                    </div>
                  )}
                </div>

                <div className={styles.ac}>
                  {hasLessons ? (
                    <Botao
                      variant={isPrimary ? "lime" : "blk"}
                      fullWidth
                      href={targetHref}
                    >
                      {ctaLabel}
                    </Botao>
                  ) : (
                    <Botao variant="blk" fullWidth disabled>
                      Em breve
                    </Botao>
                  )}

                  <div className={styles.acMeta}>
                    <small className={styles.smallLabel}>{ctaMetaLabel}</small>
                    <b
                      className={styles.acLessonTitle}
                      title={targetLesson?.title}
                    >
                      {hasLessons && targetLesson
                        ? targetLesson.title
                        : "Aulas em preparação"}
                    </b>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Próximos módulos (3 a 6) */}
      <section className={styles.mais} aria-label="Próximos módulos">
        <div className={styles.tt2}>
          <h2>Próximos módulos</h2>
          <p>Continue por aqui depois dos dois primeiros.</p>
          <strong>
            {upcomingModules.length}{" "}
            {upcomingModules.length === 1 ? "módulo" : "módulos"}
          </strong>
          <em>
            {upcomingReadyCount}{" "}
            {upcomingReadyCount === 1 ? "já com aulas" : "já com aulas"}
          </em>
        </div>

        {upcomingModules.map((mod) => {
          const tone = COVER_STYLES[mod.coverTone ?? "mod3"];
          const hasLessons = mod.lessons.length > 0;
          const totalInMod = mod.lessons.length;

          const subLabel = !hasLessons
            ? "Em breve"
            : mod.doneCount === totalInMod
              ? "Concluído"
              : mod.doneCount > 0
                ? `${mod.doneCount} de ${totalInMod} aulas`
                : `${totalInMod} ${totalInMod === 1 ? "aula" : "aulas"}`;

          const coverInner = (
            <>
              <div className={`${styles.im} ${tone.bgClass}`}>
                {mod.photoSrc ? (
                  <div className={styles.imPhotoWrap} aria-hidden="true">
                    <Image
                      src={mod.photoSrc}
                      alt={mod.photoAlt ?? mod.displayTitle}
                      fill
                      sizes="(max-width: 820px) 46vw, 220px"
                      className={styles.imPhoto}
                    />
                  </div>
                ) : (
                  <SpecialistSilhouette fill={tone.silFill} />
                )}
                <span className={styles.imKicker}>
                  Módulo {mod.displayNumber}
                </span>
                <h3 className={styles.imTitle}>{mod.displayTitle}</h3>
              </div>
              <b className={styles.cpName}>{mod.displayTitle}</b>
              <em className={styles.cpMeta}>{subLabel}</em>
            </>
          );

          if (hasLessons && mod.firstUncompletedLesson && mod.courseSlug) {
            return (
              <Link
                key={mod.displayNumber}
                href={`/trilha/modulos/${mod.courseSlug}/aula/${mod.firstUncompletedLesson.id}`}
                className={`${styles.cp} ${styles.cpInteractive}`}
              >
                {coverInner}
              </Link>
            );
          }

          return (
            <div
              key={mod.displayNumber}
              className={`${styles.cp} ${styles.cpSoon}`}
              aria-disabled="true"
            >
              {coverInner}
            </div>
          );
        })}
      </section>
    </div>
  );
}
