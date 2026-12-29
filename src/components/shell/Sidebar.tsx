"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Bot,
  ChevronLeft,
  Headphones,
  Home,
  Search,
  TrendingUp,
} from "lucide-react";
import { getActivePhaseId, NAV_PHASES } from "@/config/navigation";
import { COURSE_MODULES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./Sidebar.module.css";

const PHASE_ICONS = {
  painel: Home,
  trilha: BookOpen,
  agentes: Bot,
  vender: TrendingUp,
} as const;

export function Sidebar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const pathname = usePathname();
  const { state, brand, toggleSidebar } = usePlatform();
  const collapsed = state.sidebarCollapsed;
  const activePhase = getActivePhaseId(pathname);

  const totalLessons = COURSE_MODULES.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  );
  const progressPct = Math.round(
    (state.completedLessonIds.length / Math.max(1, totalLessons)) * 100
  );
  const mappedBusinesses = state.businesses.length;
  const phaseOrder = ["painel", "trilha", "agentes", "vender"];
  const activePhaseIndex = activePhase ? phaseOrder.indexOf(activePhase) : -1;

  return (
    <aside
      aria-label="Navegação principal"
      className={`${styles.aside} ${collapsed ? styles.asideCollapsed : ""}`}
      data-jn-recolhido={collapsed ? "true" : "false"}
    >
      <div className={styles.panel}>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          title={collapsed ? "Expandir menu" : "Recolher menu"}
        >
          <ChevronLeft size={15} className={styles.toggleIcon} />
        </button>

        <Link href="/inicio" className={styles.brandLink} aria-label={brand.name}>
          <span className={styles.brandMark}>
            <span className={styles.wordPrimary}>{brand.wordmarkPrimary}</span>
            <span className={styles.wordAccent}>{brand.wordmarkAccent}</span>
          </span>
        </Link>

        <div className={styles.tooltipWrap}>
          <button
            type="button"
            className={styles.searchTrigger}
            onClick={onOpenSearch}
            aria-label="Buscar área (Ctrl K)"
          >
            <Search size={16} />
            <span className={styles.searchText}>Buscar área</span>
            <kbd className={styles.kbd}>Ctrl K</kbd>
          </button>
          <span className={styles.balloon} role="tooltip">
            Buscar área
          </span>
        </div>

        <nav className={styles.journeyNav} aria-label="Jornada">
          <div className={styles.journeyList}>
            {NAV_PHASES.map((phase, idx) => {
              const Icon = PHASE_ICONS[phase.id];
              const isActive = activePhase === phase.id;
              const isPast = activePhaseIndex > idx;

              let subLabel: string | null = null;
              if (phase.id === "trilha") {
                subLabel = `Trilha 8 sem · ${progressPct}%`;
              } else if (phase.id === "agentes") {
                subLabel = "3 validados";
              } else if (phase.id === "vender") {
                subLabel = `Lista ${mappedBusinesses}/20`;
              }

              return (
                <div key={phase.id} className={styles.phaseWrap}>
                  <Link
                    href={phase.href}
                    className={`${styles.phaseRow} ${isActive ? styles.phaseRowActive : ""}`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span
                      className={`${styles.nodeCircle} ${
                        isActive
                          ? styles.nodeActive
                          : isPast
                            ? styles.nodePast
                            : ""
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.9} />
                    </span>

                    <span className={styles.phaseMeta}>
                      <span className={styles.phaseLabel}>{phase.label}</span>
                      {subLabel && (
                        <span
                          className={`${styles.phaseSub} ${
                            isActive ? styles.phaseSubHighlight : ""
                          }`}
                        >
                          {subLabel}
                        </span>
                      )}
                    </span>
                  </Link>

                  {/* Sub-itens expandidos quando a fase está ativa */}
                  {isActive && phase.subItems.length > 0 && (
                    <div className={styles.subList}>
                      {phase.subItems.map((sub) => {
                        const subActive =
                          pathname === sub.href ||
                          (sub.href !== "/agentes" &&
                            sub.href !== "/trilha/inicio" &&
                            sub.href !== "/vender/inicio" &&
                            pathname.startsWith(`${sub.href}/`));
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={`${styles.subLink} ${
                              subActive ? styles.subLinkActive : ""
                            }`}
                          >
                            <span className={styles.subDot} aria-hidden="true" />
                            <span>{sub.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {/* Balãozinho fluido com o nome da seção no modo recolhido */}
                  <span className={styles.balloon} role="tooltip">
                    {phase.label}
                  </span>
                </div>
              );
            })}
          </div>
        </nav>

        <div className={styles.footer}>
          <div className={styles.tooltipWrap}>
            <Link
              href="/conquistas"
              className={`${styles.footerLink} ${
                pathname === "/conquistas" ? styles.footerLinkActive : ""
              }`}
            >
              <Award size={17} strokeWidth={1.75} />
              <span className={styles.footerLabel}>Conquistas</span>
            </Link>
            <span className={styles.balloon} role="tooltip">
              Conquistas
            </span>
          </div>

          <div className={styles.tooltipWrap}>
            <Link
              href="/suporte"
              className={`${styles.footerLink} ${
                pathname === "/suporte" ? styles.footerLinkActive : ""
              }`}
            >
              <Headphones size={17} strokeWidth={1.75} />
              <span className={styles.footerLabel}>Ajuda</span>
            </Link>
            <span className={styles.balloon} role="tooltip">
              Ajuda
            </span>
          </div>

          <div className={styles.tooltipWrap}>
            <Link href="/conta" className={styles.userCard}>
              <span className={styles.avatar}>{state.profile.initials}</span>
              <span className={styles.userMeta}>
                <span className={styles.userName}>{state.profile.name}</span>
                <span className={styles.userPlan}>{state.profile.planLabel}</span>
              </span>
            </Link>
            <span className={styles.balloon} role="tooltip">
              {state.profile.firstName}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
