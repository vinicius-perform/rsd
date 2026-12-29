"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Award,
  ChevronDown,
  ChevronRight,
  Compass,
  Gauge,
  Headphones,
  LogOut,
  Moon,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { getBreadcrumbs, NAV_PHASES } from "@/config/navigation";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import styles from "./Header.module.css";

export function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, brand, toggleTheme } = usePlatform();
  const [profileOpen, setProfileOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const crumbs = getBreadcrumbs(pathname);
  const isDark = state.profile.theme === "escuro";

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    setProfileOpen(false);
    setJourneyOpen(false);
  }, [pathname]);

  return (
    <>
      <header className={styles.header} ref={headerRef}>
        <div className={styles.left}>
          <Link href="/inicio" className={styles.mobileBrand} aria-label={brand.name}>
            {brand.monogram}
          </Link>

          <button
            type="button"
            className={styles.mobileJourneyBtn}
            onClick={() => setJourneyOpen(true)}
          >
            <Compass size={14} />
            <span>{crumbs[crumbs.length - 1]?.label ?? "Painel"}</span>
            <ChevronDown size={13} />
          </button>

          <nav aria-label="Você está em" className={styles.breadcrumb}>
            {crumbs.map((c, idx) => (
              <span key={`${c.label}-${idx}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {idx > 0 && <ChevronRight size={14} className={styles.crumbSep} />}
                {c.href ? (
                  <Link href={c.href} className={styles.crumbLink}>
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        </div>

        <div className={styles.right}>
          <button
            type="button"
            className={styles.mobileSearchBtn}
            onClick={onOpenSearch}
            aria-label="Buscar área"
          >
            <Search size={17} />
          </button>

          <ThemeToggle />

          <div className={styles.menuWrap}>
            <button
              type="button"
              className={styles.avatarBtn}
              aria-expanded={profileOpen}
              aria-label="Menu da conta"
              onClick={() => setProfileOpen((v) => !v)}
            >
              {state.profile.initials}
            </button>

            {profileOpen && (
              <div className={styles.popover} role="menu">
                <div className={styles.profileHead}>
                  <span className={styles.profileAvatar}>
                    {state.profile.initials}
                  </span>
                  <div>
                    <div className={styles.profileName}>{state.profile.name}</div>
                    <div className={styles.profileEmail}>{state.profile.email}</div>
                    <span className="rsd-badge rsd-badge-brand">
                      {state.profile.planLabel}
                    </span>
                  </div>
                </div>

                <div className={styles.menuList}>
                  <Link href="/conta" className={styles.menuItem}>
                    <span className={styles.menuLeft}>
                      <User size={16} />
                      <span>Minha conta & Branding A/B</span>
                    </span>
                  </Link>
                  <Link href="/conta/uso" className={styles.menuItem}>
                    <span className={styles.menuLeft}>
                      <Gauge size={16} />
                      <span>
                        Uso do plano
                        <span className={styles.menuSub}>
                          Franquias mensais e check-ins
                        </span>
                      </span>
                    </span>
                  </Link>
                  <Link href="/conquistas" className={styles.menuItem}>
                    <span className={styles.menuLeft}>
                      <Award size={16} />
                      <span>Conquistas e certificado</span>
                    </span>
                  </Link>
                  <Link href="/suporte" className={styles.menuItem}>
                    <span className={styles.menuLeft}>
                      <Headphones size={16} />
                      <span>Ajuda</span>
                    </span>
                  </Link>
                  <Link href="/conta/privacidade" className={styles.menuItem}>
                    <span className={styles.menuLeft}>
                      <ShieldCheck size={16} />
                      <span>Privacidade, LGPD e termos</span>
                    </span>
                  </Link>
                </div>

                <button
                  type="button"
                  className={styles.switchRow}
                  style={{ width: "100%" }}
                  onClick={toggleTheme}
                >
                  <span className={styles.menuLeft}>
                    <Moon size={16} />
                    <span>Tema escuro</span>
                  </span>
                  <span
                    className={`${styles.switchTrack} ${isDark ? styles.switchTrackOn : ""}`}
                  >
                    <span className={styles.switchThumb} />
                  </span>
                </button>

                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={() => {
                    setProfileOpen(false);
                    router.push("/entrar");
                  }}
                >
                  <LogOut size={16} />
                  <span>Ir para tela de login</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {journeyOpen && (
        <div
          className={styles.journeyModalScrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) setJourneyOpen(false);
          }}
        >
          <div className={styles.journeyModal} role="dialog" aria-label="Mapa da jornada">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <strong style={{ fontSize: "1.05rem" }}>Mapa da jornada</strong>
              <button type="button" onClick={() => setJourneyOpen(false)} aria-label="Fechar">
                <X size={20} />
              </button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {NAV_PHASES.map((p) => (
                <div key={p.id} className="rsd-card" style={{ padding: 14 }}>
                  <Link href={p.href} style={{ fontWeight: 700, display: "block", marginBottom: p.subItems.length ? 8 : 0 }}>
                    {p.phaseNumber ? `Fase ${p.phaseNumber} · ` : ""}
                    {p.label}
                  </Link>
                  {p.subItems.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {p.subItems.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="rsd-btn rsd-btn-outline rsd-btn-sm"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
