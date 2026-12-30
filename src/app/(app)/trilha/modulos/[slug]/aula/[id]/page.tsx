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
import { COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./aula.module.css";

export default function AulaPage() {
  const params = useParams<{ slug: string; id: string }>();
  const {
    state,
    toggleLessonCompleted,
    toggleLessonSaved,
    notify,
  } = usePlatform();

  const [playing, setPlaying] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const allLessons = COURSE_MODULES.flatMap((m) => m.lessons);
  const currentIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === params.id)
  );
  const lesson = allLessons[currentIndex] ?? allLessons[0];
  const currentModule =
    COURSE_MODULES.find((m) => m.slug === lesson.moduleSlug) ??
    COURSE_MODULES[0];

  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const isDone = state.completedLessonIds.includes(lesson.id);
  const isSaved = state.savedLessonIds.includes(lesson.id);

  const indexContent = (
    <div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)", fontWeight: 600 }}>
          AULAS DE APRENDIZADO
        </div>
        <strong style={{ fontSize: "1rem" }}>{currentModule.title}</strong>
      </div>
      <div style={{ display: "grid", gap: 4 }}>
        {COURSE_MODULES.map((mod) => (
          <div key={mod.slug} style={{ marginBottom: 12 }}>
            <div
              style={{
                fontSize: "var(--rsd-fs-micro)",
                fontWeight: 700,
                color: "var(--rsd-tinta-3)",
                padding: "4px 8px",
              }}
            >
              Módulo {mod.number} · {mod.weeksLabel}
            </div>
            {mod.lessons.map((item) => {
              const done = state.completedLessonIds.includes(item.id);
              const active = item.id === lesson.id;
              return (
                <Link
                  key={item.id}
                  href={`/trilha/modulos/${mod.slug}/aula/${item.id}`}
                  className={`${styles.sideLesson} ${active ? styles.sideLessonActive : ""}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 999,
                      border: `1.5px solid ${done ? "var(--rsd-marca)" : "var(--rsd-linha-forte)"}`,
                      background: done ? "var(--rsd-marca)" : "transparent",
                      color: "#fff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    {done && <Check size={12} strokeWidth={3} />}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div>{item.title}</div>
                    <div style={{ fontSize: "0.7rem", opacity: 0.7 }} className="rsd-mono">
                      Semana {item.week} · {item.duration}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <Link
          href="/trilha/inicio"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            minHeight: 44,
            fontSize: 15,
            fontWeight: 500,
            color: "var(--rsd-tinta)",
          }}
        >
          <ArrowLeft size={16} />
          Aprendizado
        </Link>
      </div>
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
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", opacity: 0.85 }}>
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

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", opacity: 0.85 }}>
              <span>{playing ? "Aula em reprodução (embed pronto para PandaVideo/YouTube)" : "Clique para simular reprodução"}</span>
              <span className="rsd-mono">Semana {lesson.week}</span>
            </div>
          </div>

          <div className={styles.headRow}>
            <div>
              <div className={styles.eyebrow}>
                Semana {lesson.week} · Aula {currentIndex + 1} de {allLessons.length} · {lesson.duration}
              </div>
              <h1 className={styles.title}>{lesson.title}</h1>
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

              <Link
                href="/suporte"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
              >
                <MessageSquareText size={15} />
                Tirar dúvida
              </Link>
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
                  href={`/trilha/modulos/${prevLesson.moduleSlug}/aula/${prevLesson.id}`}
                  className="rsd-btn rsd-btn-outline rsd-btn-sm"
                >
                  <ArrowLeft size={14} />
                  Anterior
                </Link>
              )}
              {nextLesson ? (
                <Link
                  href={`/trilha/modulos/${nextLesson.moduleSlug}/aula/${nextLesson.id}`}
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                  data-gesto="linha"
                >
                  Próxima aula
                  <span data-seta>
                    <ArrowRight size={14} />
                  </span>
                </Link>
              ) : (
                <Link
                  href="/caixa-rapido"
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                >
                  Ir para Caixa Rápido
                </Link>
              )}
            </div>
          </div>

          <div className={styles.parallelBox}>
            <div className={styles.parallelCard}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
                ENTREGA DA SEMANA {lesson.week}
              </div>
              <p style={{ fontSize: "var(--rsd-fs-apoio)", fontWeight: 600, marginTop: 4 }}>
                {lesson.weeklyDeliverable}
              </p>
            </div>
            <div className={styles.parallelCard}>
              <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-marca-texto)" }}>
                AÇÃO DE VENDA EM PARALELO
              </div>
              <p style={{ fontSize: "var(--rsd-fs-apoio)", fontWeight: 600, marginTop: 4 }}>
                {lesson.parallelSalesAction}
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.secTitle}>Sobre esta aula</h2>
            <p style={{ color: "var(--rsd-tinta-2)", fontSize: "var(--rsd-fs-apoio)" }}>
              {lesson.summary}
            </p>
          </div>

          <div className={styles.section}>
            <h2 className={styles.secTitle}>Tópicos principais</h2>
            <div style={{ display: "grid", gap: 8 }}>
              {lesson.topics.map((t, idx) => (
                <div key={t} className={styles.topicItem}>
                  <span className={styles.topicNum}>0{idx + 1}</span>
                  <span>{t}</span>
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
                      <div style={{ fontWeight: 600, fontSize: "var(--rsd-fs-apoio)" }}>
                        {mat.name}
                      </div>
                      <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
                        {mat.type} · {mat.size} — {mat.summary}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rsd-btn rsd-btn-outline rsd-btn-sm"
                    onClick={() =>
                      notify(`Material "${mat.name}" preparado para download.`, "neutral")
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

        <aside className={`rsd-card ${styles.sidebarCard}`}>{indexContent}</aside>
      </div>

      {drawerOpen && (
        <div
          className={styles.drawerScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className={styles.drawer}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>Aulas do curso</strong>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Fechar">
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
