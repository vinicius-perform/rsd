"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Search,
  Sparkles,
} from "lucide-react";
import { COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./modulos.module.css";

type FilterTab = "todas" | "andamento" | "concluidas" | "salvas";

export default function ModulosPage() {
  const { state, toggleLessonSaved } = usePlatform();
  const [tab, setTab] = useState<FilterTab>("todas");
  const [query, setQuery] = useState("");

  const courseLessonIds = useMemo(
    () => new Set(COURSE_MODULES.flatMap((m) => m.lessons.map((l) => l.id))),
    []
  );
  const doneCourseCount = state.completedLessonIds.filter((id) =>
    courseLessonIds.has(id)
  ).length;
  const savedCourseCount = state.savedLessonIds.filter((id) =>
    courseLessonIds.has(id)
  ).length;

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSE_MODULES.map((mod) => {
      const lessons = mod.lessons.filter((l) => {
        const isDone = state.completedLessonIds.includes(l.id);
        const isSaved = state.savedLessonIds.includes(l.id);
        if (tab === "concluidas" && !isDone) return false;
        if (tab === "andamento" && isDone) return false;
        if (tab === "salvas" && !isSaved) return false;
        if (q) {
          return (
            l.title.toLowerCase().includes(q) ||
            l.summary.toLowerCase().includes(q) ||
            l.topics.some((t) => t.toLowerCase().includes(q)) ||
            mod.title.toLowerCase().includes(q)
          );
        }
        return true;
      });
      return { ...mod, filteredLessons: lessons };
    }).filter((m) => m.filteredLessons.length > 0);
  }, [tab, query, state.completedLessonIds, state.savedLessonIds]);

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Módulos e Aulas (Trilha 8 Semanas)</h1>
          <p className={styles.sub}>
            Curso livre prático estruturado para 1 hora por dia. Venda em paralelo
            desde a Semana 1 para você não desistir antes de gerar renda.
          </p>
        </div>
      </header>

      <div className={styles.toolbar} data-tour="trilha-filtros">
        <SegmentedTabs
          ariaLabel="Filtrar aulas"
          value={tab}
          onChange={setTab}
          items={[
            { id: "todas", label: "Todas" },
            { id: "andamento", label: "A fazer" },
            {
              id: "concluidas",
              label: "Concluídas",
              meta: doneCourseCount,
            },
            {
              id: "salvas",
              label: "Salvas",
              meta: savedCourseCount,
            },
          ]}
        />

        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar aula ou assunto..."
            className={`rsd-input ${styles.searchInput}`}
          />
        </div>
      </div>

      {filteredModules.length === 0 ? (
        <div className="rsd-card" style={{ padding: 36, textAlign: "center" }}>
          <p style={{ fontWeight: 600 }}>Nenhuma aula encontrada nesse filtro.</p>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 6 }}>
            Limpe a busca ou alterne para &ldquo;Todas&rdquo;.
          </p>
        </div>
      ) : (
        <div className={styles.modulesGrid}>
          {filteredModules.map((mod) => {
            const doneInMod = mod.lessons.filter((l) =>
              state.completedLessonIds.includes(l.id)
            ).length;
            const pct = Math.round((doneInMod / mod.lessons.length) * 100);

            return (
              <section
                key={mod.slug}
                className={`rsd-card ${styles.modCard}`}
                data-tour={mod.number === 1 ? "modulo-1" : undefined}
              >
                <div className={styles.modHead}>
                  <div>
                    <span className="rsd-badge rsd-badge-brand">
                      Módulo {mod.number} · {mod.weeksLabel}
                    </span>
                    <h2 className={styles.modTitle}>{mod.title}</h2>
                    <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", maxWidth: "60ch" }}>
                      {mod.shortDesc}
                    </p>
                    <div className={styles.modOutcome}>
                      <Sparkles size={14} />
                      <span>Você termina com: {mod.outcome}</span>
                    </div>
                  </div>

                  <div className={styles.progressBox}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "var(--rsd-fs-meta)",
                        fontWeight: 600,
                      }}
                    >
                      <span>
                        {doneInMod}/{mod.lessons.length} aulas
                      </span>
                      <span className="rsd-mono">{pct}%</span>
                    </div>
                    <div className={styles.track}>
                      <div className={styles.fill} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>

                <div className={styles.lessonList}>
                  {mod.filteredLessons.map((lesson) => {
                    const isDone = state.completedLessonIds.includes(lesson.id);
                    const isSaved = state.savedLessonIds.includes(lesson.id);
                    return (
                      <div key={lesson.id} className={styles.lessonRow}>
                        <Link
                          href={`/trilha/modulos/${mod.slug}/aula/${lesson.id}`}
                          className={styles.lessonLeft}
                          style={{ flex: 1 }}
                        >
                          <span
                            className={`${styles.lessonDot} ${
                              isDone ? styles.lessonDotDone : ""
                            }`}
                          >
                            {isDone ? <Check size={14} strokeWidth={3} /> : lesson.order}
                          </span>
                          <div>
                            <div className={styles.lessonTitle}>{lesson.title}</div>
                            <div className={styles.lessonMeta}>
                              Semana {lesson.week} · Entrega: {lesson.weeklyDeliverable}
                            </div>
                          </div>
                        </Link>

                        <div className={styles.lessonRight}>
                          <span
                            className="rsd-mono"
                            style={{
                              fontSize: "var(--rsd-fs-micro)",
                              color: "var(--rsd-tinta-3)",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <Clock size={12} /> {lesson.duration}
                          </span>
                          <button
                            type="button"
                            className="rsd-btn rsd-btn-ghost rsd-btn-sm"
                            aria-label={isSaved ? "Remover dos salvos" : "Salvar aula"}
                            onClick={() => toggleLessonSaved(lesson.id)}
                          >
                            <Bookmark
                              size={15}
                              fill={isSaved ? "var(--rsd-marca)" : "none"}
                              color={isSaved ? "var(--rsd-marca)" : "currentColor"}
                            />
                          </button>
                          <Link
                            href={`/trilha/modulos/${mod.slug}/aula/${lesson.id}`}
                            className="rsd-btn rsd-btn-outline rsd-btn-sm"
                            data-gesto="linha"
                          >
                            Assistir
                            <span data-seta>
                              <ArrowRight size={14} />
                            </span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
