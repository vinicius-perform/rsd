"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Download,
  FileText,
  List,
  MessageSquareText,
  Pause,
  Play,
  X,
} from "lucide-react";
import { CAIXA_RAPIDO_LESSONS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./aula.module.css";

export default function CaixaRapidoAulaPage() {
  const params = useParams<{ id: string }>();
  const {
    state,
    toggleLessonCompleted,
    toggleLessonSaved,
    openMentorWithContext,
    notify,
  } = usePlatform();

  const [playing, setPlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentIndex = Math.max(
    0,
    CAIXA_RAPIDO_LESSONS.findIndex((l) => l.id === params.id)
  );
  const lesson = CAIXA_RAPIDO_LESSONS[currentIndex] ?? CAIXA_RAPIDO_LESSONS[0];
  const prevLesson =
    currentIndex > 0 ? CAIXA_RAPIDO_LESSONS[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < CAIXA_RAPIDO_LESSONS.length - 1
      ? CAIXA_RAPIDO_LESSONS[currentIndex + 1]
      : null;

  const isDone = state.completedLessonIds.includes(lesson.id);
  const isSaved = state.savedLessonIds.includes(lesson.id);

  const indexContent = (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: "var(--rsd-fs-micro)",
            color: "var(--rsd-tinta-3)",
            fontWeight: 600,
          }}
        >
          CAIXA RÁPIDO
        </div>
        <strong style={{ fontSize: "1rem" }}>
          Aulas 0 a {CAIXA_RAPIDO_LESSONS.length - 1}
        </strong>
      </div>

      <div style={{ display: "grid", gap: 4 }}>
        {CAIXA_RAPIDO_LESSONS.map((item) => {
          const done = state.completedLessonIds.includes(item.id);
          const active = item.id === lesson.id;
          return (
            <Link
              key={item.id}
              href={`/caixa-rapido/aula/${item.id}`}
              className={`${styles.sideLesson} ${
                active ? styles.sideLessonActive : ""
              }`}
              onClick={() => setDrawerOpen(false)}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  border: `1.5px solid ${
                    done ? "var(--rsd-marca)" : "var(--rsd-linha-forte)"
                  }`,
                  background: done ? "var(--rsd-marca)" : "transparent",
                  color: done ? "var(--rsd-marca-inversa)" : "inherit",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  flexShrink: 0,
                  marginTop: 1,
                }}
                className="rsd-mono"
              >
                {done ? <Check size={12} strokeWidth={3} /> : item.number}
              </span>

              <div style={{ minWidth: 0 }}>
                <div>
                  {item.title}
                  {item.instructor ? ` (${item.instructor})` : ""}
                </div>
                <div
                  style={{ fontSize: "0.7rem", opacity: 0.7 }}
                  className="rsd-mono"
                >
                  Aula {item.number} · {item.duration}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <div>
      <button
        type="button"
        className={`rsd-btn rsd-btn-outline rsd-btn-sm ${styles.mobileIndexBtn}`}
        onClick={() => setDrawerOpen(true)}
      >
        <List size={15} />
        Todas as aulas
      </button>

      <div className={styles.layout}>
        <article className={`rsd-card ${styles.mainCard}`}>
          <div className={styles.playerStage}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.75rem",
                opacity: 0.85,
              }}
            >
              <span>{lesson.videoPreviewLabel}</span>
              <span className="rsd-mono">{lesson.duration}</span>
            </div>

            <button
              type="button"
              className={styles.playBtn}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pausar aula" : "Assistir aula"}
            >
              {playing ? (
                <Pause size={26} fill="currentColor" />
              ) : (
                <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
              )}
            </button>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "0.75rem",
                opacity: 0.85,
              }}
            >
              <span>
                {playing
                  ? "Aula em reprodução (embed pronto para PandaVideo/YouTube)"
                  : "Clique para iniciar a aula"}
              </span>
              <span className="rsd-mono">
                Aula {lesson.number}
                {lesson.instructor ? ` · ${lesson.instructor}` : ""}
              </span>
            </div>
          </div>

          <div className={styles.headRow}>
            <div>
              <div className={styles.eyebrow}>
                Caixa Rápido · Aula {lesson.number} de{" "}
                {CAIXA_RAPIDO_LESSONS.length - 1} · {lesson.duration}
                {lesson.instructor ? ` · ${lesson.instructor}` : ""}
              </div>
              <h1 className={styles.title}>
                {lesson.number} — {lesson.title}
                {lesson.instructor ? ` (${lesson.instructor})` : ""}
              </h1>
              <p className={styles.subtitle}>{lesson.subtitle}</p>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
                onClick={() => toggleLessonSaved(lesson.id)}
              >
                <Bookmark
                  size={15}
                  fill={isSaved ? "var(--rsd-marca)" : "none"}
                  color={isSaved ? "var(--rsd-marca)" : "currentColor"}
                />
                {isSaved ? "Salva" : "Salvar"}
              </button>

              <button
                type="button"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
                onClick={() =>
                  openMentorWithContext(
                    `Caixa Rápido — Aula ${lesson.number}: ${lesson.title}`
                  )
                }
              >
                <MessageSquareText size={15} />
                Tirar dúvida
              </button>
            </div>
          </div>

          <div className={styles.actionBar}>
            <button
              type="button"
              className={`rsd-btn ${isDone ? "rsd-btn-outline" : "rsd-btn-brand"}`}
              onClick={() => toggleLessonCompleted(lesson.id)}
            >
              <Check size={16} />
              {isDone ? "Aula concluída (desmarcar)" : "Concluir aula"}
            </button>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {prevLesson && (
                <Link
                  href={`/caixa-rapido/aula/${prevLesson.id}`}
                  className="rsd-btn rsd-btn-outline rsd-btn-sm"
                >
                  <ArrowLeft size={14} />
                  Aula {prevLesson.number}
                </Link>
              )}
              {nextLesson ? (
                <Link
                  href={`/caixa-rapido/aula/${nextLesson.id}`}
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                  data-gesto="linha"
                >
                  Próxima aula ({nextLesson.number})
                  <span data-seta>
                    <ArrowRight size={14} />
                  </span>
                </Link>
              ) : (
                <Link
                  href="/caixa-rapido"
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                >
                  Voltar ao Caixa Rápido
                </Link>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.secTitle}>Sobre esta aula</h2>
            <p
              style={{
                color: "var(--rsd-tinta-2)",
                fontSize: "var(--rsd-fs-apoio)",
              }}
            >
              {lesson.summary}
            </p>
          </div>

          <div className={styles.section}>
            <h2 className={styles.secTitle}>Conteúdo abordado</h2>
            <div style={{ display: "grid", gap: 8 }}>
              {lesson.topics.map((topic, idx) => (
                <div key={topic} className={styles.topicItem}>
                  <span className={styles.topicNum}>0{idx + 1}</span>
                  <span>{topic}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.secTitle}>Materiais da aula</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {lesson.materials.map((mat) => (
                <div key={mat.id} className={styles.matCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <FileText size={20} color="var(--rsd-marca)" />
                    <div>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: "var(--rsd-fs-apoio)",
                        }}
                      >
                        {mat.name}
                      </div>
                      <div
                        style={{
                          fontSize: "var(--rsd-fs-micro)",
                          color: "var(--rsd-tinta-2)",
                        }}
                      >
                        {mat.type} · {mat.size} — {mat.summary}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rsd-btn rsd-btn-outline rsd-btn-sm"
                    onClick={() =>
                      notify(
                        `Material "${mat.name}" preparado para download.`,
                        "neutral"
                      )
                    }
                  >
                    <Download size={14} />
                    Baixar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </article>

        <aside className={`rsd-card ${styles.sidebarCard}`}>
          {indexContent}
        </aside>
      </div>

      {drawerOpen && (
        <div
          className={styles.drawerScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawer}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <strong>Aulas do Caixa Rápido</strong>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>
            {indexContent}
          </div>
        </div>
      )}
    </div>
  );
}
