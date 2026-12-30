"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, MessageCircle, Search } from "lucide-react";
import { Botao, MarcaD, Pergunta, TelaVazia } from "@/components/ds";
import { SUPPORT_FAQS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./suporte.module.css";

const SUPPORT_WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || ""
).replace(/\D/g, "");
const HAS_WHATSAPP = SUPPORT_WHATSAPP_NUMBER.length >= 10;

export default function SuportePage() {
  const { state } = usePlatform();
  const [query, setQuery] = useState("");

  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORT_FAQS;
    return SUPPORT_FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
    );
  }, [query]);

  const whatsappHref = useMemo(() => {
    if (!HAS_WHATSAPP) return "";
    const msg = `Olá, equipe de suporte RSD! Sou ${state.profile.name} (${state.profile.email}) e preciso de ajuda com a plataforma.`;
    return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [state.profile.name, state.profile.email]);

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Suporte</h1>
          <p>
            Fale com nossa equipe no WhatsApp ou consulte as perguntas
            frequentes.
          </p>
        </div>

        <div className={styles.searchWrap}>
          <Search
            size={17}
            strokeWidth={1.75}
            className={styles.searchIcon}
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar dúvida"
            className={styles.searchInput}
            placeholder="Buscar dúvida..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      {/* Chamada principal: Suporte do sistema no WhatsApp (exibe botão apenas quando NEXT_PUBLIC_SUPPORT_WHATSAPP estiver configurado) */}
      <section className={styles.waBanner}>
        <MarcaD variant="faixa" />
        <div className={styles.waCopy}>
          <h2>Precisa falar com o suporte agora?</h2>
          <p>
            Chame nossa equipe no WhatsApp para tirar dúvidas de acesso,
            plataforma, aulas ou configurações da sua conta.
          </p>
        </div>
        {HAS_WHATSAPP && (
          <Botao
            variant="lime"
            href={whatsappHref}
            external
            className={styles.waCta}
          >
            <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Chamar no WhatsApp</span>
            <ArrowUpRight size={17} strokeWidth={1.75} aria-hidden="true" />
          </Botao>
        )}
      </section>

      {/* Perguntas frequentes */}
      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Perguntas frequentes</h2>
          <span className={styles.sectionCount}>
            {faqs.length} {faqs.length === 1 ? "pergunta" : "perguntas"}
          </span>
        </div>

        {faqs.length === 0 ? (
          <TelaVazia
            titulo="Nenhuma pergunta encontrada"
            descricao="Limpe a busca ou chame o suporte direto no WhatsApp."
            acaoLabel="Limpar busca"
            onAcao={() => setQuery("")}
            mostrarMarca={false}
          />
        ) : (
          <div className={styles.faqList}>
            {faqs.map((faq, idx) => (
              <Pergunta
                key={faq.id}
                titulo={faq.question}
                aberta={idx === 0 && !query.trim()}
              >
                <p>{faq.answer}</p>
              </Pergunta>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
