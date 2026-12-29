"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Bot,
  Home,
  LayoutGrid,
  TrendingUp,
  X,
} from "lucide-react";
import { getActivePhaseId, NAV_PHASES } from "@/config/navigation";
import styles from "./MobileDock.module.css";

export function MobileDock() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const active = getActivePhaseId(pathname);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      <div className={styles.dockWrap}>
        <nav className={styles.dock} aria-label="Navegação principal mobile">
          <Link
            href="/inicio"
            className={`${styles.item} ${active === "painel" ? styles.active : ""}`}
          >
            <Home size={18} />
            <span>Painel</span>
          </Link>
          <Link
            href="/trilha/modulos"
            className={`${styles.item} ${active === "trilha" ? styles.active : ""}`}
          >
            <BookOpen size={18} />
            <span>Trilha</span>
          </Link>
          <Link
            href="/agentes"
            className={`${styles.item} ${active === "agentes" ? styles.active : ""}`}
          >
            <Bot size={18} />
            <span>Agentes</span>
          </Link>
          <Link
            href="/vender/lista-20"
            className={`${styles.item} ${active === "vender" ? styles.active : ""}`}
          >
            <TrendingUp size={18} />
            <span>Vender</span>
          </Link>
          <button
            type="button"
            className={styles.item}
            onClick={() => setMoreOpen(true)}
          >
            <LayoutGrid size={18} />
            <span>Mais</span>
          </button>
        </nav>
      </div>

      {moreOpen && (
        <div
          className={styles.drawerScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div className={styles.drawer} role="dialog" aria-label="Todas as áreas">
            <div className={styles.drawerHead}>
              <strong>Todas as áreas</strong>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Fechar">
                <X size={20} />
              </button>
            </div>

            {NAV_PHASES.filter((p) => p.subItems.length > 0).map((phase) => (
              <div key={phase.id} className={styles.drawerGroup}>
                <div className={styles.drawerGroupTitle}>{phase.label}</div>
                <div className={styles.drawerGrid}>
                  {phase.subItems.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={styles.drawerLink}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <div className={styles.drawerGroup}>
              <div className={styles.drawerGroupTitle}>Conta e Apoio</div>
              <div className={styles.drawerGrid}>
                <Link href="/mentor" className={styles.drawerLink}>Mentor IA</Link>
                <Link href="/conquistas" className={styles.drawerLink}>Conquistas</Link>
                <Link href="/suporte" className={styles.drawerLink}>Ajuda</Link>
                <Link href="/conta" className={styles.drawerLink}>Minha conta</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
