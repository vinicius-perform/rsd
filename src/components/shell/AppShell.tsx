"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { hasDemoSession } from "@/lib/auth/session";
import {
  isSupabaseConfigured,
  loadSupabaseBrowserClient,
} from "@/lib/supabase/client";
import { SignOutProvider } from "@/components/auth/SignOutProvider";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileDock } from "./MobileDock";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ToastStack } from "@/components/ui/ToastStack";
import styles from "./AppShell.module.css";

const CommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = usePlatform();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sessionBlocked, setSessionBlocked] = useState(false);

  // Evita opacity: 0 no primeiro carregamento SSR (melhora LCP); anima só em trocas de rota
  const initialPathnameRef = useRef(pathname);
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    if (pathname !== initialPathnameRef.current) {
      setHasNavigated(true);
    }
  }, [pathname]);

  const verifySession = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      if (!hasDemoSession()) {
        setSessionBlocked(true);
        window.location.replace("/entrar");
      }
      return;
    }

    const supabase = await loadSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setSessionBlocked(true);
      window.location.replace("/entrar");
    }
  }, []);

  useEffect(() => {
    void verifySession();

    const onPageShow = () => {
      void verifySession();
    };
    const onPopState = () => {
      void verifySession();
    };

    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("popstate", onPopState);
    };
  }, [verifySession]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleOpenSearch = useCallback(() => setSearchOpen(true), []);
  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);

  if (sessionBlocked) {
    return null;
  }

  return (
    <SignOutProvider>
      <div
        className={styles.shell}
        data-app-shell="true"
        data-tema={state.profile.theme}
      >
        <Sidebar onOpenSearch={handleOpenSearch} />
        <div className={styles.mainCol}>
          <Header />
          <main className={styles.content}>
            <div
              key={pathname}
              className={styles.routeStage}
              data-route-stage={hasNavigated ? "true" : undefined}
            >
              {children}
            </div>
          </main>
        </div>
        <MobileDock onOpenSearch={handleOpenSearch} />
        {searchOpen && (
          <CommandPalette open={searchOpen} onClose={handleCloseSearch} />
        )}
        <CookieBanner />
        <ToastStack />
      </div>
    </SignOutProvider>
  );
}
