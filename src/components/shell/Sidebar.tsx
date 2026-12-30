"use client";

import { memo, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  ChevronLeft,
  Headphones,
  Home,
  LogOut,
  Search,
  Zap,
} from "lucide-react";
import {
  AGENT_TEMPLATES,
  CAIXA_RAPIDO_LESSONS,
  COURSE_MODULES,
} from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { useSignOut } from "@/components/auth/SignOutProvider";
import {
  RsdHorizontalSvg,
  RsdSymbolSvg,
} from "@/components/brand/RsdWordmarkSvg";
import styles from "./Sidebar.module.css";

const ALL_COURSE_LESSONS = COURSE_MODULES.flatMap((m) => m.lessons);
const COURSE_LESSON_IDS = new Set(ALL_COURSE_LESSONS.map((l) => l.id));

export const Sidebar = memo(function Sidebar({
  onOpenSearch,
}: {
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const { state, toggleSidebar } = usePlatform();
  const { signingOut, requestSignOut } = useSignOut();
  const collapsed = state.sidebarCollapsed;

  const { completedCourseCount, caixaCompletedCount, nextCaixaLesson } =
    useMemo(() => {
      const completedSet = new Set(state.completedLessonIds);
      const courseDone = state.completedLessonIds.filter((id) =>
        COURSE_LESSON_IDS.has(id)
      ).length;
      const caixaDone = CAIXA_RAPIDO_LESSONS.filter((l) =>
        completedSet.has(l.id)
      ).length;
      const nextCaixa =
        CAIXA_RAPIDO_LESSONS.find((l) => !completedSet.has(l.id)) ??
        CAIXA_RAPIDO_LESSONS[0];
      return {
        completedCourseCount: courseDone,
        caixaCompletedCount: caixaDone,
        nextCaixaLesson: nextCaixa,
      };
    }, [state.completedLessonIds]);

  const mainItems = [
    {
      id: "painel",
      label: "Painel",
      href: "/inicio",
      icon: Home,
      active: pathname === "/inicio",
      meta: "",
    },
    {
      id: "caixa-rapido",
      label: "Caixa Rápido",
      href: `/caixa-rapido/aula/${nextCaixaLesson.id}`,
      icon: Zap,
      active: pathname.startsWith("/caixa-rapido"),
      meta: `${caixaCompletedCount}/${CAIXA_RAPIDO_LESSONS.length}`,
    },
    {
      id: "trilha",
      label: "Aprendizado",
      href: "/trilha/inicio",
      icon: BookOpen,
      active: pathname.startsWith("/trilha"),
      meta: `${completedCourseCount}/${ALL_COURSE_LESSONS.length}`,
    },
    {
      id: "agentes",
      label: "Agentes",
      href: "/agentes/inicio",
      icon: Bot,
      active: pathname.startsWith("/agentes"),
      meta: `${AGENT_TEMPLATES.length}`,
    },
  ];

  const activeMainIndex = mainItems.findIndex((item) => item.active);

  const planShort = state.profile.planLabel.split("·")[0]?.trim() || state.profile.planLabel;
  const isSuporte = pathname.startsWith("/suporte");
  const isConta = pathname.startsWith("/conta");

  return (
    <aside
      aria-label="Navegação principal"
      className={`${styles.aside} ${collapsed ? styles.asideCollapsed : ""}`}
      data-jn-recolhido={collapsed ? "true" : "false"}
    >
      <button
        type="button"
        className={styles.toggleBtn}
        onClick={toggleSidebar}
        aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
        title={collapsed ? "Expandir menu" : "Recolher menu"}
      >
        <span className={styles.toggleDot} aria-hidden="true">
          <ChevronLeft size={16} strokeWidth={1.75} className={styles.toggleIcon} />
        </span>
      </button>

      <Link
        href="/inicio"
        className={styles.brandLink}
        aria-label="RSD — Rico Sem Diploma"
      >
        <span className={styles.brandFullSlot} data-logo-destino="true">
          <RsdHorizontalSvg className={styles.brandFullSvg} />
        </span>
        <span className={styles.brandCompactSlot} data-logo-destino="true">
          <RsdSymbolSvg className={styles.brandCompactSvg} />
        </span>
      </Link>

      <div className={styles.tooltipWrap}>
        <button
          type="button"
          className={styles.searchBtn}
          onClick={onOpenSearch}
          aria-label={collapsed ? "Buscar" : undefined}
        >
          <Search size={17} strokeWidth={1.75} aria-hidden="true" />
          <span className={styles.searchText}>Buscar</span>
          <kbd className={styles.kbd} aria-hidden="true">
            Ctrl K
          </kbd>
        </button>
        <span className={styles.balloon} role="tooltip">
          Buscar
        </span>
      </div>

      <nav className={styles.nav} aria-label="Áreas principais">
        <span
          className={styles.navIndicator}
          aria-hidden="true"
          style={{
            opacity: activeMainIndex >= 0 ? 1 : 0,
            transform: `translateY(${Math.max(0, activeMainIndex) * 50}px)`,
          }}
        />
        {mainItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className={styles.tooltipWrap}>
              <Link
                href={item.href}
                className={`${styles.navLink} ${styles.mainNavLink} ${item.active ? styles.on : ""}`}
                aria-current={item.active ? "page" : undefined}
              >
                <Icon size={20} strokeWidth={1.75} className={styles.navIcon} aria-hidden="true" />
                <span className={styles.navLabel}>{item.label}</span>
                {item.meta && <em className={styles.navMeta}>{item.meta}</em>}
              </Link>
              <span className={styles.balloon} role="tooltip">
                {item.label}
              </span>
            </div>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.tooltipWrap}>
          <Link
            href="/suporte"
            className={`${styles.navLink} ${isSuporte ? styles.on : ""}`}
            aria-current={isSuporte ? "page" : undefined}
          >
            <Headphones size={20} strokeWidth={1.75} className={styles.navIcon} aria-hidden="true" />
            <span className={styles.navLabel}>Suporte</span>
          </Link>
          <span className={styles.balloon} role="tooltip">
            Suporte
          </span>
        </div>

        <div className={styles.userRow}>
          <div className={`${styles.tooltipWrap} ${styles.userLinkWrap}`}>
            <Link
              href="/conta"
              className={`${styles.navLink} ${styles.userCard} ${isConta ? styles.on : ""}`}
              aria-current={isConta ? "page" : undefined}
            >
              <span className={styles.avatar}>
                {state.profile.avatarUrl ? (
                  <img
                    src={state.profile.avatarUrl}
                    alt={state.profile.name}
                    className={styles.avatarImg}
                  />
                ) : (
                  state.profile.initials
                )}
              </span>
              <span className={styles.userMeta}>
                <span className={styles.userName}>{state.profile.name}</span>
                <small className={styles.userPlan}>
                  {signingOut ? "Saindo..." : planShort}
                </small>
              </span>
            </Link>
            <span className={styles.balloon} role="tooltip">
              Minha conta
            </span>
          </div>

          <div className={styles.tooltipWrap}>
            <button
              type="button"
              className={styles.logoutBtn}
              onClick={requestSignOut}
              disabled={signingOut}
              aria-label={signingOut ? "Saindo..." : "Sair"}
              title={signingOut ? "Saindo..." : "Sair"}
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span
              className={`${styles.logoutBalloon} ${
                signingOut ? styles.logoutBalloonVisible : ""
              }`}
              role="tooltip"
            >
              {signingOut ? "Saindo..." : "Sair"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
});
