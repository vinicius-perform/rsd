"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Bot,
  Headphones,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  Search,
  User,
  X,
  Zap,
} from "lucide-react";
import { CAIXA_RAPIDO_LESSONS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { useSignOut } from "@/components/auth/SignOutProvider";
import styles from "./MobileDock.module.css";

export function MobileDock({
  onOpenSearch,
}: {
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const { state, setTheme } = usePlatform();
  const { signingOut, requestSignOut } = useSignOut();
  const [moreOpen, setMoreOpen] = useState(false);

  const nextCaixa =
    CAIXA_RAPIDO_LESSONS.find(
      (l) => !state.completedLessonIds.includes(l.id)
    ) ?? CAIXA_RAPIDO_LESSONS[0];

  const isPainel = pathname === "/inicio";
  const isCaixa = pathname.startsWith("/caixa-rapido");
  const isTrilha = pathname.startsWith("/trilha");
  const isAgentes = pathname.startsWith("/agentes");
  const isMaisRoute =
    pathname.startsWith("/mentor") ||
    pathname.startsWith("/suporte") ||
    pathname.startsWith("/conta");

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  return (
    <>
      <nav className={styles.dock} aria-label="Navegação principal mobile">
        <Link
          href="/inicio"
          className={`${styles.item} ${isPainel ? styles.on : ""}`}
          aria-current={isPainel ? "page" : undefined}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <Home size={21} strokeWidth={1.75} />
          </span>
          <span>Painel</span>
        </Link>

        <Link
          href={`/caixa-rapido/aula/${nextCaixa.id}`}
          className={`${styles.item} ${isCaixa ? styles.on : ""}`}
          aria-current={isCaixa ? "page" : undefined}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <Zap size={21} strokeWidth={1.75} />
          </span>
          <span>Caixa</span>
        </Link>

        <Link
          href="/trilha/inicio"
          className={`${styles.item} ${isTrilha ? styles.on : ""}`}
          aria-current={isTrilha ? "page" : undefined}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <BookOpen size={21} strokeWidth={1.75} />
          </span>
          <span>Trilha</span>
        </Link>

        <Link
          href="/agentes/inicio"
          className={`${styles.item} ${isAgentes ? styles.on : ""}`}
          aria-current={isAgentes ? "page" : undefined}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <Bot size={21} strokeWidth={1.75} />
          </span>
          <span>Agentes</span>
        </Link>

        <button
          type="button"
          className={`${styles.item} ${moreOpen || isMaisRoute ? styles.on : ""}`}
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((v) => !v)}
        >
          <span className={styles.iconWrap} aria-hidden="true">
            <Menu size={21} strokeWidth={1.75} />
          </span>
          <span>Mais</span>
        </button>
      </nav>

      {moreOpen && (
        <div
          className={styles.scrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div
            className={styles.sheet}
            role="dialog"
            aria-modal="true"
            aria-label="Mais opções"
          >
            <div className={styles.sheetHead}>
              <h2 className={styles.sheetTitle}>Mais</h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setMoreOpen(false)}
                aria-label="Fechar menu"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>

            <div className={styles.linkList}>
              <Link href="/mentor" className={styles.sheetLink}>
                <MessageSquareText size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Mentor IA</span>
              </Link>
              <Link href="/suporte" className={styles.sheetLink}>
                <Headphones size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Ajuda</span>
              </Link>
              <Link href="/conta" className={styles.sheetLink}>
                <User size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Minha conta</span>
              </Link>
              <button
                type="button"
                className={styles.sheetLink}
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSearch();
                }}
              >
                <Search size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Buscar</span>
              </button>
            </div>

            <div className={styles.themeBlock}>
              <span className={styles.themeLabel}>Tema</span>
              <div className={styles.seg} role="group" aria-label="Escolher tema">
                <button
                  type="button"
                  className={`${styles.segBtn} ${
                    state.profile.theme === "claro" ? styles.segOn : ""
                  }`}
                  aria-pressed={state.profile.theme === "claro"}
                  onClick={() => setTheme("claro")}
                >
                  Claro
                </button>
                <button
                  type="button"
                  className={`${styles.segBtn} ${
                    state.profile.theme === "escuro" ? styles.segOn : ""
                  }`}
                  aria-pressed={state.profile.theme === "escuro"}
                  onClick={() => setTheme("escuro")}
                >
                  Escuro
                </button>
              </div>
            </div>

            <button
              type="button"
              className={styles.logoutBtn}
              disabled={signingOut}
              onClick={() => {
                setMoreOpen(false);
                requestSignOut();
              }}
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{signingOut ? "Saindo..." : "Sair"}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
