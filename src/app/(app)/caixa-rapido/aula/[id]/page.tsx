"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  FileText,
  MessageSquareText,
  Pause,
  Play,
} from "lucide-react";
import {
  Abas,
  Botao,
  ListaAulas,
  MarcaD,
  TelaVazia,
  type AulaListaItem,
} from "@/components/ds";
import { CAIXA_RAPIDO_THUMBS } from "@/lib/data/caixaRapidoThumbs";
import { CAIXA_RAPIDO_LESSONS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./aula.module.css";

type LessonTab = "sobre" | "conteudo" | "materiais";

export default function CaixaRapidoAulaPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    toggleLessonCompleted,
    toggleLessonSaved,
    notify,
  } = usePlatform();

  const [playing, setPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<LessonTab>("sobre");

  const currentIndex = Math.max(
    0,
    CAIXA_RAPIDO_LESSONS.findIndex((l) => l.id === params.id)
  );
  const lesson = CAIXA_RAPIDO_LESSONS[currentIndex] ?? CAIXA_RAPIDO_LESSONS[0];
  const displayNumber = currentIndex + 1;
  const nextLesson =
    currentIndex < CAIXA_RAPIDO_LESSONS.length - 1
      ? CAIXA_RAPIDO_LESSONS[currentIndex + 1]
      : null;

  const isDone = state.completedLessonIds.includes(lesson.id);
  const isSaved = state.savedLessonIds.includes(lesson.id);
  const lessonThumb = CAIXA_RAPIDO_THUMBS[lesson.id];

  const { caixaDone, caixaTotal, caixaPct, listItems } = useMemo(() => {
    const completedSet = new Set(state.completedLessonIds);
    const total = CAIXA_RAPIDO_LESSONS.length;
    const done = CAIXA_RAPIDO_LESSONS.filter((l) =>
      completedSet.has(l.id)
    ).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const items: AulaListaItem[] = CAIXA_RAPIDO_LESSONS.map((item, idx) => ({
      id: item.id,
      numero: idx + 1,
      titulo: item.title,
      href: `/caixa-rapido/aula/${item.id}`,
      concluida: completedSet.has(item.id),
      atual: item.id === lesson.id,
    }));

    return {
      caixaDone: done,
      caixaTotal: total,
      caixaPct: pct,
      listItems: items,
    };
  }, [state.completedLessonIds, lesson.id]);

  const handleCompleteAction = () => {
    if (!isDone) {
      toggleLessonCompleted(lesson.id);
      if (nextLesson) {
        router.push(`/caixa-rapido/aula/${nextLesson.id}`);
      }
      return;
    }

    toggleLessonCompleted(lesson.id);
  };

  const primaryLabel = isDone
    ? "Aula concluída"
    : nextLesson
      ? "Concluir e avançar"
      : "Concluir aula";

  return (
    <div>
      <div className={styles.volta}>
        <Link href="/caixa-rapido" className={styles.voltaLink}>
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Caixa Rápido</span>
        </Link>
      </div>

      <div className={styles.gAula}>
        <div className={styles.mainCol}>
          <div
            className={`${styles.video} ${playing ? styles.videoPlaying : ""}`}
          >
            {lessonThumb ? (
              <div
                key={lesson.id}
                className={styles.videoThumbWrap}
                aria-hidden="true"
              >
                <Image
                  src={lessonThumb}
                  alt={lesson.title}
                  fill
                  sizes="(max-width: 1180px) 100vw, 900px"
                  className={styles.videoThumb}
                  priority
                />
              </div>
            ) : (
              <MarcaD variant="video" />
            )}
            <button
              type="button"
              className={styles.playBtn}
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pausar aula" : "Assistir"}
            >
              {playing ? (
                <Pause size={28} fill="currentColor" strokeWidth={1.75} />
              ) : (
                <Play size={30} fill="currentColor" strokeWidth={1.75} />
              )}
            </button>

            {playing && (
              <div className={styles.playBar}>
                <span>
                  Aula {displayNumber} de {caixaTotal}
                </span>
                <div className={styles.playScrubber}>
                  <div className={styles.playScrubberFill} />
                </div>
                <span className={styles.playTime}>{lesson.duration}</span>
              </div>
            )}
          </div>

          <div className={styles.tit}>
            <div className={styles.titInfo}>
              <h1>
                {lesson.title}
                {lesson.instructor ? ` (${lesson.instructor})` : ""}
              </h1>
              <p>{lesson.subtitle}</p>
            </div>

            <Botao
              variant="icon"
              onClick={() => toggleLessonSaved(lesson.id)}
              aria-label={isSaved ? "Remover dos salvos" : "Salvar aula"}
              aria-pressed={isSaved}
            >
              <Bookmark
                size={19}
                strokeWidth={1.75}
                fill={isSaved ? "currentColor" : "none"}
              />
            </Botao>

            <Botao
              variant="out"
              className={styles.askAction}
              href="/suporte"
            >
              <MessageSquareText
                size={17}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Tirar dúvida</span>
            </Botao>

            <Botao
              variant={isDone ? "out" : "lime"}
              className={styles.primaryAction}
              onClick={handleCompleteAction}
            >
              <Check size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{primaryLabel}</span>
            </Botao>
          </div>

          <Abas<LessonTab>
            ariaLabel="Detalhes da aula"
            value={activeTab}
            onChange={setActiveTab}
            items={[
              { id: "sobre", label: "Sobre a aula" },
              { id: "conteudo", label: "Conteúdo" },
              { id: "materiais", label: "Materiais" },
            ]}
          />

          <div key={activeTab} className={styles.tabPanel} role="tabpanel">
            {activeTab === "sobre" && (
              <p className={styles.txt}>{lesson.summary}</p>
            )}

            {activeTab === "conteudo" &&
              (lesson.topics.length === 0 ? (
                <TelaVazia
                  titulo="Nenhum tópico listado"
                  descricao="O resumo desta aula está disponível na aba Sobre a aula."
                  mostrarMarca={false}
                />
              ) : (
                <ol className={styles.topicList}>
                  {lesson.topics.map((topic, idx) => (
                    <li key={topic} className={styles.topicItem}>
                      <span className={styles.topicNum}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ol>
              ))}

            {activeTab === "materiais" &&
              (lesson.materials.length === 0 ? (
                <TelaVazia
                  titulo="Nenhum material anexo"
                  descricao="Esta aula não possui arquivos extras para baixar."
                  mostrarMarca={false}
                />
              ) : (
                <div className={styles.matList}>
                  {lesson.materials.map((mat) => (
                    <div key={mat.id} className={styles.matRow}>
                      <div className={styles.matInfo}>
                        <FileText
                          size={20}
                          strokeWidth={1.75}
                          className={styles.matIcon}
                          aria-hidden="true"
                        />
                        <div>
                          <div className={styles.matTitle}>{mat.name}</div>
                          <div className={styles.matMeta}>
                            {mat.type} · {mat.size} — {mat.summary}
                          </div>
                        </div>
                      </div>
                      <Botao
                        variant="out"
                        compact
                        onClick={() =>
                          notify(
                            `Material "${mat.name}" preparado para download.`,
                            "neutral"
                          )
                        }
                      >
                        <Download
                          size={15}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>Baixar</span>
                      </Botao>
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>

        <aside className={styles.sideCol}>
          <ListaAulas
            variant="compact"
            titulo="Aulas"
            resumo={`${caixaDone} de ${caixaTotal} concluídas`}
            progressoPct={caixaPct}
            items={listItems}
            mostrarMarcaNoVazio={false}
          />
        </aside>
      </div>
    </div>
  );
}
