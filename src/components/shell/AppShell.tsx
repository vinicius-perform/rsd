"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { hasDemoSession } from "@/lib/auth/session";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { SignOutProvider } from "@/components/auth/SignOutProvider";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileDock } from "./MobileDock";
import { CommandPalette } from "./CommandPalette";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ToastStack } from "@/components/ui/ToastStack";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = usePlatform();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sessionBlocked, setSessionBlocked] = useState(false);

  const verifySession = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      if (!hasDemoSession()) {
        setSessionBlocked(true);
        window.location.replace("/entrar");
      }
      return;
    }

    const supabase = createSupabaseBrowserClient();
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
        <Sidebar onOpenSearch={() => setSearchOpen(true)} />
        <div className={styles.mainCol}>
          <Header />
          <main className={styles.content}>
          <div
            key={pathname}
            className={styles.routeStage}
            data-route-stage="true"
          >
            {children}
          </div>
        </main>
        </div>
        <MobileDock onOpenSearch={() => setSearchOpen(true)} />
        <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
        <CookieBanner />
        <ToastStack />
      </div>
    </SignOutProvider>
  );
}
