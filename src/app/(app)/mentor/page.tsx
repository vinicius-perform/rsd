"use client";

import { useState } from "react";
import { Bookmark, Plus, Send, Sparkles } from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";

const SUGGESTIONS = [
  "Qual é o melhor agente para eu começar no meu bairro?",
  "Escreva um roteiro curto de WhatsApp para clínica odontológica",
  "Como responder quando o empresário diz que tem ferramenta de R$ 99?",
  "Quais cláusulas de LGPD e WhatsApp preciso colocar no contrato?",
];

export default function MentorFullPage() {
  const {
    state,
    addMentorConversation,
    appendMentorMessage,
    toggleSaveMentorConversation,
  } = usePlatform();

  const [listTab, setListTab] = useState<"recentes" | "salvas">("recentes");
  const [selectedId, setSelectedId] = useState<string>(
    state.mentorConversations[0]?.id ?? ""
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const conversations = state.mentorConversations.filter((c) =>
    listTab === "salvas" ? c.saved : true
  );
  const active =
    state.mentorConversations.find((c) => c.id === selectedId) ?? null;

  const sendText = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setLoading(true);

    let convId = active?.id;
    if (!convId) {
      const created = addMentorConversation(text.slice(0, 52));
      convId = created.id;
      setSelectedId(created.id);
    }

    appendMentorMessage(convId, "user", text);

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, contextRef: active?.contextRef }),
      });
      const data = (await res.json()) as { reply?: string };
      appendMentorMessage(
        convId,
        "assistant",
        data.reply ?? "Tente novamente em alguns instantes."
      );
    } catch {
      appendMentorMessage(
        convId,
        "assistant",
        "Falha temporária de conexão."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(240px, 300px) minmax(0, 1fr)",
        gap: 16,
        minHeight: "calc(100dvh - 120px)",
        viewTransitionName: "mentor-ia",
      }}
    >
      <aside className="rsd-card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={16} color="var(--rsd-marca)" />
            Mentor IA
          </strong>
          <button
            type="button"
            className="rsd-btn rsd-btn-primary rsd-btn-sm"
            onClick={() => setSelectedId("")}
          >
            <Plus size={14} />
            Nova
          </button>
        </div>

        <SegmentedTabs
          ariaLabel="Filtrar conversas"
          value={listTab}
          onChange={setListTab}
          items={[
            { id: "recentes", label: "Recentes" },
            { id: "salvas", label: "Salvas" },
          ]}
        />

        <div style={{ display: "grid", gap: 6, overflowY: "auto" }}>
          {conversations.map((c) => (
            <div
              key={c.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 10px",
                borderRadius: 12,
                background:
                  active?.id === c.id ? "var(--rsd-marca-nevoa)" : "var(--rsd-canvas)",
                border: `1px solid ${active?.id === c.id ? "var(--rsd-marca)" : "var(--rsd-linha)"}`,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedId(c.id)}
                style={{ flex: 1, textAlign: "left", minWidth: 0 }}
              >
                <div style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {c.title}
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--rsd-tinta-3)" }}>
                  {c.updatedAtLabel}
                </div>
              </button>
              <button
                type="button"
                aria-label="Salvar conversa"
                onClick={() => toggleSaveMentorConversation(c.id)}
              >
                <Bookmark
                  size={14}
                  fill={c.saved ? "var(--rsd-marca)" : "none"}
                  color={c.saved ? "var(--rsd-marca)" : "var(--rsd-tinta-3)"}
                />
              </button>
            </div>
          ))}
        </div>
      </aside>

      <section className="rsd-card" style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ flex: 1, padding: 24, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>
          {!active || active.messages.length === 0 ? (
            <div style={{ margin: "auto", maxWidth: 560, textAlign: "center" }}>
              <span className="rsd-badge rsd-badge-brand">Ilimitado · Não reduz franquia</span>
              <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700, marginTop: 12 }}>
                Olá, {state.profile.firstName}. O que precisa destravar agora?
              </h1>
              <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)", marginTop: 6, marginBottom: 20 }}>
                Treinado no método de 1h/dia, nos 3 agentes validados, LGPD para
                clínicas e primeira venda no bairro.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="rsd-card"
                    data-gesto="cartao"
                    style={{ padding: 14, textAlign: "left", fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}
                    onClick={() => sendText(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            active.messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  padding: "13px 16px",
                  borderRadius: 16,
                  background:
                    m.role === "user" ? "var(--rsd-cta)" : "var(--rsd-canvas)",
                  color:
                    m.role === "user" ? "var(--rsd-tinta-inversa)" : "var(--rsd-tinta)",
                  border:
                    m.role === "user" ? "none" : "1px solid var(--rsd-linha)",
                  fontSize: "var(--rsd-fs-apoio)",
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.content}
              </div>
            ))
          )}
          {loading && (
            <div style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-3)" }}>
              Elaborando resposta prática...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendText();
          }}
          style={{
            padding: 16,
            borderTop: "1px solid var(--rsd-linha)",
            display: "flex",
            gap: 10,
          }}
        >
          <input
            type="text"
            className="rsd-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Conte o que aconteceu na sua conversa ou qual dúvida surgiu na aula..."
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="rsd-btn rsd-btn-brand"
          >
            <Send size={15} />
            Enviar
          </button>
        </form>
      </section>
    </div>
  );
}
