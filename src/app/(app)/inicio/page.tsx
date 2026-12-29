"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Clock,
  Globe,
  Pause,
  Play,
} from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { LiveClock } from "@/components/ui/LiveClock";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import styles from "./inicio.module.css";

type VideoTabId = "boas-vindas" | "como-usar";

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
    title: "Como navegar entre Trilha, 3 Agentes e Caixa Rápido",
    desc: "Veja como cada tela alimenta a seguinte: do aprendizado prático e agentes validados ao Caixa Rápido.",
    duration: "08:15",
    progressDemo: 54,
  },
};

export default function InicioPage() {
  const { state } = usePlatform();
  const [videoTab, setVideoTab] = useState<VideoTabId>("boas-vindas");
  const [playing, setPlaying] = useState(false);
  const [dateStr, setDateStr] = useState("Segunda-feira, 28 de dezembro");

  const activeVideo = VIDEO_CONTENT[videoTab];

  return (
    <div className={styles.wrap}>
      <div className={styles.mosaic}>
        {/* Card Boas-vindas (horizontal acima do player) */}
        <section className={`rsd-card-nevoa ${styles.boasCard}`}>
          <h1 className={styles.boasHeading}>
            <span>Boas-vindas,</span>
            <span className={styles.boasName}>{state.profile.firstName}</span>
          </h1>

          <div className={styles.boasTop}>
            <div className={styles.boasDateMeta}>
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
        </section>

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
      </div>
    </div>
  );
}
