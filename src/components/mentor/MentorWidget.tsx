"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Maximize2,
  MessageSquareText,
  Minus,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { startSmartTransition } from "@/lib/viewTransition";
import styles from "./MentorWidget.module.css";

const QUICK_PROMPTS = [
  "Me ajude a escrever 1 mensagem curta de escuta para clínica do bairro",
  "Cliente disse que existe ferramenta de R$ 99/mês — como respondo?",
  "Quais cuidados de LGPD preciso seguir no agente de clínicas?",
  "Como explicar o custo do WhatsApp acima de 1.000 mensagens?",
];

export function MentorWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    mentorWidgetOpen,
    setMentorWidgetOpen,
    mentorDraftContext,
    addMentorConversation,
    appendMentorMessage,
  } = usePlatform();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Na tela cheia /mentor o widget flutuante não é duplicado
  if (pathname === "/mentor") return null;

  const activeConv =
    state.mentorConversations.find((c) => c.id === activeConvId) ??
    state.mentorConversations[0];

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setLoading(true);

    let targetId = activeConvId;
    if (!targetId) {
      const conv = addMentorConversation(
        text.slice(0, 48),
        mentorDraftContext
      );
      targetId = conv.id;
      setActiveConvId(conv.id);
    }

    appendMentorMessage(targetId, "user", text);

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          contextRef: mentorDraftContext ?? pathname,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      appendMentorMessage(
        targetId,
        "assistant",
        data.reply ?? "Não consegui responder agora. Tente novamente."
      );
    } catch {
      appendMentorMessage(
        targetId,
        "assistant",
        "Houve uma falha temporária de conexão. Tente novamente em instantes."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!mentorWidgetOpen) {
    return (
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setMentorWidgetOpen(true)}
        aria-label="Abrir Mentor IA"
      >
        <MessageSquareText size={17} />
        <span>Mentor IA</span>
      </button>
    );
  }

  return (
    <section className={styles.panel} aria-label="Mentor IA">
      <div className={styles.head}>
        <div className={styles.headLeft}>
          <span className={styles.iconBox}>
            <Sparkles size={17} />
          </span>
          <div>
            <div className={styles.headTitle}>Mentor IA</div>
            <div className={styles.headSub}>
              {mentorDraftContext
                ? `Contexto: ${mentorDraftContext}`
                : "Seu apoio prático até o 1º cliente"}
            </div>
          </div>
        </div>

        <div className={styles.headActions}>
          <button
            type="button"
            className={styles.iconBtn}
            title="Nova conversa"
            onClick={() => setActiveConvId(null)}
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            title="Expandir para tela cheia"
            onClick={() => {
              startSmartTransition(() => {
                setMentorWidgetOpen(false);
                router.push("/mentor");
              });
            }}
          >
            <Maximize2 size={15} />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            title="Minimizar Mentor IA"
            onClick={() => setMentorWidgetOpen(false)}
          >
            <Minus size={17} />
          </button>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.welcomeCard}>
          <div className={styles.welcomeTitle}>
            {state.profile.firstName}, onde você travou hoje?
          </div>
          <p className={styles.welcomeSub}>
            Peça roteiro curto para o bairro, treino de objeção ou revisão de
            proposta. Não consome franquia do plano.
          </p>
        </div>

        {(!activeConvId || !activeConv || activeConv.messages.length === 0) && (
          <div className={styles.chips}>
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                className={styles.chip}
                onClick={() => handleSend(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {activeConvId &&
          activeConv?.messages.map((m) => (
            <div
              key={m.id}
              className={`${styles.msg} ${
                m.role === "user" ? styles.msgUser : styles.msgBot
              }`}
            >
              <div>{m.content}</div>
              <span className={styles.msgTime}>{m.timeLabel}</span>
            </div>
          ))}

        {loading && (
          <div className={`${styles.msg} ${styles.msgBot}`}>
            Pensando no próximo passo prático...
          </div>
        )}
      </div>

      <div className={styles.composer}>
        <div className={styles.inputRow}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Conte sua dúvida ou cole a resposta do empresário..."
            className={styles.textarea}
            rows={1}
          />
          <button
            type="button"
            className={styles.sendBtn}
            disabled={!input.trim() || loading}
            onClick={() => handleSend()}
            aria-label="Enviar mensagem"
          >
            <Send size={16} />
          </button>
        </div>
        <div className={styles.footNote}>
          <span>Enter envia · Shift+Enter quebra linha</span>
          <span>Ilimitado no plano</span>
        </div>
      </div>
    </section>
  );
}
