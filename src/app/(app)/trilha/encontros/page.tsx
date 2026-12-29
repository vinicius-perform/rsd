"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Play,
  Search,
  Video,
  X,
} from "lucide-react";
import { MENTORSHIP_RECORDINGS } from "@/lib/data/seed";
import type { MentorshipRecording } from "@/lib/data/types";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./encontros.module.css";

export default function EncontrosPage() {
  const { state, toggleMentorshipCheckin, notify } = usePlatform();
  const [view, setView] = useState<"calendario" | "gravacoes">("calendario");
  const [trackFilter, setTrackFilter] = useState<string>("Todas");
  const [search, setSearch] = useState("");
  const [activeRecording, setActiveRecording] =
    useState<MentorshipRecording | null>(null);

  const recordings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MENTORSHIP_RECORDINGS.filter((r) => {
      if (trackFilter !== "Todas" && r.track !== trackFilter) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.summary.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [trackFilter, search]);

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Encontros ao vivo & Gravações</h1>
          <p className={styles.sub}>
            Plantões semanais da turma para revisão de Lista dos 20, correção de
            abordagens e aprovação pré-entrega dos seus agentes.
          </p>
        </div>

        <Link href="/conta/uso" className="rsd-badge rsd-badge-brand">
          Restam {state.quotas.mentorshipCheckinsRemaining} check-ins ({state.quotas.mentorshipCheckinsRollover} guardados)
        </Link>
      </header>

      <div className={styles.controls}>
        <SegmentedTabs
          ariaLabel="Modo de visualização dos encontros"
          value={view}
          onChange={setView}
          items={[
            { id: "calendario", label: "Calendário", meta: state.mentorshipSessions.length },
            { id: "gravacoes", label: "Gravações", meta: MENTORSHIP_RECORDINGS.length },
          ]}
        />

        {view === "gravacoes" && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--rsd-tinta-3)",
                }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar gravação..."
                className="rsd-input"
                style={{ paddingLeft: 38, width: 230 }}
              />
            </div>

            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="rsd-select"
              style={{ width: 190 }}
              aria-label="Filtrar por trilha"
            >
              <option value="Todas">Todas as trilhas</option>
              <option value="Primeira Venda">Primeira Venda</option>
              <option value="Implementação">Implementação</option>
              <option value="Correção de Call">Correção de Call</option>
            </select>
          </div>
        )}
      </div>

      {view === "calendario" ? (
        <div className={styles.grid}>
          {state.mentorshipSessions.map((session) => (
            <article key={session.id} className={`rsd-card ${styles.sessionCard}`} data-gesto="cartao">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className={styles.datePill}>
                  <Calendar size={13} />
                  {session.weekday} · {session.dayLabel}
                </span>
                <span
                  className={`rsd-badge ${
                    session.status === "aberta" ? "rsd-badge-brand" : "rsd-badge-neutral"
                  }`}
                >
                  {session.track}
                </span>
              </div>

              <h2 style={{ fontSize: "1.05rem", fontWeight: 700 }}>{session.title}</h2>
              <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", flex: 1 }}>
                {session.description}
              </p>

              <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)", display: "flex", gap: 12 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <Clock size={12} /> {session.timeRange} (Brasília)
                </span>
                <span>Mentor: {session.mentor}</span>
              </div>

              <div style={{ paddingTop: 8, borderTop: "1px solid var(--rsd-linha)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)" }}>
                  {session.status === "encerrada"
                    ? "Sessão encerrada"
                    : session.checkedIn
                      ? "Vaga confirmada"
                      : "Vagas abertas"}
                </span>

                {session.status === "aberta" ? (
                  <button
                    type="button"
                    className={`rsd-btn rsd-btn-sm ${
                      session.checkedIn ? "rsd-btn-outline" : "rsd-btn-primary"
                    }`}
                    onClick={() => toggleMentorshipCheckin(session.id)}
                  >
                    {session.checkedIn && <Check size={14} />}
                    {session.checkedIn ? "Check-in feito" : "Fazer check-in"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rsd-btn rsd-btn-outline rsd-btn-sm"
                    onClick={() => setView("gravacoes")}
                  >
                    <Video size={14} />
                    Ver gravação
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.recList}>
          {recordings.map((rec) => (
            <article key={rec.id} className={`rsd-card ${styles.recRow}`}>
              <div style={{ maxWidth: "66ch" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <span className={styles.datePill}>{rec.dateLabel}</span>
                  <span className="rsd-badge rsd-badge-brand">{rec.track}</span>
                  <span className="rsd-mono" style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                    {rec.duration}
                  </span>
                </div>
                <h2 style={{ fontSize: "1.03rem", fontWeight: 700 }}>{rec.title}</h2>
                <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
                  {rec.summary}
                </p>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {rec.hasMaterial && (
                  <button
                    type="button"
                    className="rsd-btn rsd-btn-outline rsd-btn-sm"
                    onClick={() => notify(`Download preparado: ${rec.materialName}`, "neutral")}
                  >
                    <FileText size={14} />
                    Material
                  </button>
                )}
                <button
                  type="button"
                  className="rsd-btn rsd-btn-primary rsd-btn-sm"
                  onClick={() => setActiveRecording(rec)}
                >
                  <Play size={14} />
                  Assistir
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeRecording && (
        <div
          className={styles.modalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveRecording(null);
          }}
        >
          <div className={styles.modal} role="dialog" aria-label={activeRecording.title}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <span className="rsd-badge rsd-badge-brand">{activeRecording.track}</span>
                <h3 style={{ marginTop: 6 }}>{activeRecording.title}</h3>
              </div>
              <button type="button" onClick={() => setActiveRecording(null)} aria-label="Fechar">
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                aspectRatio: "16/9",
                borderRadius: 16,
                background: "radial-gradient(circle at 30% 25%, #1d1d24, #0e0e11 78%)",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 20,
                textAlign: "center",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <Play size={40} color="#cef52a" />
              <strong>Player HTML5 pronto para URL assinada (Supabase Storage)</strong>
              <span style={{ fontSize: "var(--rsd-fs-meta)", opacity: 0.78 }}>
                Duração: {activeRecording.duration} · Mentor: {activeRecording.mentor}
              </span>
            </div>

            <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
              {activeRecording.summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
