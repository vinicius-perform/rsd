"use client";

import { useMemo, useState } from "react";
import {
  BarraProgresso,
  Botao,
  Card,
  ListaAulas,
  Passo,
  type AulaListaItem,
} from "@/components/ds";
import { COURSE_MODULES, MENTORSHIP_RECORDINGS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./trilha-inicio.module.css";

export default function TrilhaInicioPage() {
  const { state } = usePlatform();

  const {
    totalLessons,
    doneLessons,
    pct,
    activeModuleSlug,
    nextLesson,
    openSessions,
    recordingsCount,
  } = useMemo(() => {
    const completedSet = new Set(state.completedLessonIds);
    const allLessons = COURSE_MODULES.flatMap((m) => m.lessons);
    const total = allLessons.length;
    const done = allLessons.filter((l) => completedSet.has(l.id)).length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    const next = allLessons.find((l) => !completedSet.has(l.id)) ?? null;
    const activeSlug = next?.moduleSlug ?? COURSE_MODULES[0]?.slug ?? "";
    const open = state.mentorshipSessions.filter(
      (s) => s.status === "aberta"
    ).length;

    return {
      totalLessons: total,
      doneLessons: done,
      pct: percent,
      activeModuleSlug: activeSlug,
      nextLesson: next,
      openSessions: open,
      recordingsCount: MENTORSHIP_RECORDINGS.length,
    };
  }, [state.completedLessonIds, state.mentorshipSessions]);

  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const currentExpanded = expandedSlug ?? activeModuleSlug;

  const deliverableText =
    nextLesson?.weeklyDeliverable ??
    "Todas as entregas semanais da Trilha foram concluídas.";

  const sessionsSummary = `${openSessions} ${
    openSessions === 1 ? "aberto" : "abertos"
  } para check-in e ${recordingsCount} ${
    recordingsCount === 1 ? "gravação" : "gravações"
  } para assistir.`;

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Trilha</h1>
          <p>
            {COURSE_MODULES.length} módulos em 8 semanas, com 1 hora por dia.
          </p>
        </div>

        <div className={styles.pg}>
          <b className={styles.pgNum}>{pct}%</b>
          <span className={styles.pgInfo}>
            {doneLessons} de {totalLessons} aulas
            <BarraProgresso
              valor={pct}
              className={styles.pgBar}
              ariaLabel="Progresso geral na Trilha"
            />
          </span>
        </div>
      </header>

      <div className={styles.gTr}>
        <div className={styles.mods}>
          {COURSE_MODULES.map((mod) => {
            const doneInMod = mod.lessons.filter((l) =>
              state.completedLessonIds.includes(l.id)
            ).length;
            const isActive = mod.slug === activeModuleSlug;
            const isExpanded = currentExpanded === mod.slug;

            const lessonItems: AulaListaItem[] = mod.lessons.map(
              (lesson, idx) => ({
                id: lesson.id,
                numero: idx + 1,
                titulo: lesson.title,
                href: `/trilha/modulos/${mod.slug}/aula/${lesson.id}`,
                concluida: state.completedLessonIds.includes(lesson.id),
                atual: lesson.id === nextLesson?.id,
                ctaLabel: "Continuar",
              })
            );

            return (
              <Passo
                key={mod.slug}
                numero={mod.number}
                titulo={mod.title}
                descricao={mod.shortDesc}
                meta={`${doneInMod} de ${mod.lessons.length}`}
                ativo={isActive || isExpanded}
                expandido={isExpanded}
                onToggle={() =>
                  setExpandedSlug((prev) => {
                    const current = prev ?? activeModuleSlug;
                    return current === mod.slug ? "" : mod.slug;
                  })
                }
              >
                <ListaAulas
                  variant="surface"
                  items={lessonItems}
                  mostrarMarcaNoVazio={false}
                />
              </Passo>
            );
          })}
        </div>

        <aside className={styles.lat}>
          <Card>
            <h3>Entrega da semana</h3>
            <p>{deliverableText}</p>
          </Card>

          <Card>
            <h3>Encontros ao vivo</h3>
            <p>{sessionsSummary}</p>
            <Botao
              variant="out"
              href="/trilha/encontros"
              className={styles.latBtn}
            >
              Ver encontros
            </Botao>
          </Card>
        </aside>
      </div>
    </div>
  );
}
