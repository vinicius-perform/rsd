"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  Play,
  Search,
  Zap,
} from "lucide-react";
import { CAIXA_RAPIDO_THUMBS } from "@/lib/data/caixaRapidoThumbs";
import { CAIXA_RAPIDO_LESSONS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./caixaRapido.module.css";

type FilterTab = "todas" | "andamento" | "concluidas" | "salvas";

export default function CaixaRapidoPage() {
  const { state, toggleLessonSaved } = usePlatform();
  const [tab, setTab] = useState<FilterTab>("todas");
  const [query, setQuery] = useState("");

  const lessonIds = useMemo(
    () => new Set(CAIXA_RAPIDO_LESSONS.map((l) => l.id)),
    []
  );

  const completedCount = state.completedLessonIds.filter((id) =>
    lessonIds.has(id)
  ).length;
  const savedCount = state.savedLessonIds.filter((id) =>
    lessonIds.has(id)
  ).length;
  const pct = Math.round(
    (completedCount / Math.max(1, CAIXA_RAPIDO_LESSONS.length)) * 100
  );

  const nextLesson =
    CAIXA_RAPIDO_LESSONS.find(
      (l) => !state.completedLessonIds.includes(l.id)
    ) ?? CAIXA_RAPIDO_LESSONS[0];

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAIXA_RAPIDO_LESSONS.filter((l) => {
      const isDone = state.completedLessonIds.includes(l.id);
      const isSaved = state.savedLessonIds.includes(l.id);
      if (tab === "concluidas" && !isDone) return false;
      if (tab === "andamento" && isDone) return false;
      if (tab === "salvas" && !isSaved) return false;
      if (q) {
        return (
          l.title.toLowerCase().includes(q) ||
          l.subtitle.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q) ||
          (l.instructor?.toLowerCase().includes(q) ?? false) ||
          l.topics.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [tab, query, state.completedLessonIds, state.savedLessonIds]);

  return (
    <div>
      <header className={styles.header}>
        <div>
          <span className="rsd-badge rsd-badge-brand">
            <Zap size={13} />
            Caixa Rápido · {CAIXA_RAPIDO_LESSONS.length} aulas
          </span>
          <h1 className={styles.title}>Caixa Rápido</h1>
          <p className={styles.sub}>
            Da estrutura de produto e oferta até inteligência artificial,
            tráfego, atendimento de leads e cálculo de margem e lucro.
          </p>
        </div>

        <Link
          href={`/caixa-rapido/aula/${nextLesson.id}`}
          className="rsd-btn rsd-btn-brand"
          data-gesto="linha"
        >
          {completedCount === 0
            ? `Começar Aula ${nextLesson.number}`
            : `Continuar Aula ${nextLesson.number}`}
          <span data-seta>
            <ArrowRight size={16} />
          </span>
        </Link>
      </header>

      <div className={styles.toolbar}>
        <SegmentedTabs
          ariaLabel="Filtrar aulas do Caixa Rápido"
          value={tab}
          onChange={setTab}
          items={[
            { id: "todas", label: "Todas" },
            { id: "andamento", label: "A fazer" },
            { id: "concluidas", label: "Concluídas", meta: completedCount },
            { id: "salvas", label: "Salvas", meta: savedCount },
          ]}
        />

        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar aula ou tópico..."
            className={`rsd-input ${styles.searchInput}`}
          />
        </div>
      </div>

      <section className={`rsd-card ${styles.mainCard}`}>
        <div className={styles.cardHead}>
          <div>
            <span className="rsd-badge rsd-badge-neutral">
              Sequência completa · Aulas 0 a {CAIXA_RAPIDO_LESSONS.length - 1}
            </span>
            <h2 className={styles.cardTitle}>Aulas do Caixa Rápido</h2>
            <p
              style={{
                fontSize: "var(--rsd-fs-meta)",
                color: "var(--rsd-tinta-2)",
              }}
            >
              Siga na ordem para estruturar oferta, IA, tráfego, atendimento e
              margem do produto.
            </p>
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
                {completedCount}/{CAIXA_RAPIDO_LESSONS.length} aulas concluídas
              </span>
              <span className="rsd-mono">{pct}%</span>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {filteredLessons.length === 0 ? (
          <div style={{ padding: "28px 16px", textAlign: "center" }}>
            <p style={{ fontWeight: 600 }}>
              Nenhuma aula encontrada nesse filtro.
            </p>
            <p
              style={{
                fontSize: "var(--rsd-fs-meta)",
                color: "var(--rsd-tinta-2)",
                marginTop: 6,
              }}
            >
              Limpe a busca ou alterne para &ldquo;Todas&rdquo;.
            </p>
          </div>
        ) : (
          <div className={styles.lessonList}>
            {filteredLessons.map((lesson, idx) => {
              const isDone = state.completedLessonIds.includes(lesson.id);
              const isSaved = state.savedLessonIds.includes(lesson.id);
              const thumbSrc = CAIXA_RAPIDO_THUMBS[lesson.id];
              return (
                <div key={lesson.id} className={styles.lessonRow}>
                  <Link
                    href={`/caixa-rapido/aula/${lesson.id}`}
                    className={styles.lessonLeft}
                  >
                    {thumbSrc ? (
                      <span className={styles.lessonThumb} aria-hidden="true">
                        <Image
                          src={thumbSrc}
                          alt=""
                          fill
                          sizes="132px"
                          priority={idx === 0}
                          className={styles.lessonThumbImg}
                        />
                        <span
                          className={`${styles.lessonThumbBadge} ${
                            isDone ? styles.lessonThumbBadgeDone : ""
                          }`}
                        >
                          {isDone ? (
                            <Check size={12} strokeWidth={2.6} />
                          ) : (
                            <Play size={11} fill="currentColor" strokeWidth={1.75} />
                          )}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`${styles.lessonDot} ${
                          isDone ? styles.lessonDotDone : ""
                        }`}
                      >
                        {isDone ? (
                          <Check size={14} strokeWidth={3} />
                        ) : (
                          lesson.number
                        )}
                      </span>
                    )}

                    <div style={{ minWidth: 0 }}>
                      <div
                        className="rsd-mono"
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--rsd-tinta-3)",
                          marginBottom: 2,
                        }}
                      >
                        Aula {lesson.number}
                      </div>
                      <div className={styles.lessonTitleRow}>
                        <span className={styles.lessonTitle}>
                          {lesson.title}
                        </span>
                        {lesson.instructor && (
                          <span className={styles.instructorBadge}>
                            {lesson.instructor}
                          </span>
                        )}
                      </div>
                      <p className={styles.lessonDesc}>{lesson.subtitle}</p>
                      <div className={styles.topicChips}>
                        {lesson.topics.map((topic) => (
                          <span key={topic} className={styles.topicChip}>
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>

                  <div className={styles.lessonRight}>
                    <button
                      type="button"
                      className="rsd-btn rsd-btn-ghost rsd-btn-sm"
                      aria-label={
                        isSaved ? "Remover dos salvos" : "Salvar aula"
                      }
                      onClick={() => toggleLessonSaved(lesson.id)}
                    >
                      <Bookmark
                        size={15}
                        fill={isSaved ? "var(--rsd-marca)" : "none"}
                        color={isSaved ? "var(--rsd-marca)" : "currentColor"}
                      />
                    </button>

                    <Link
                      href={`/caixa-rapido/aula/${lesson.id}`}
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
        )}
      </section>
    </div>
  );
}
