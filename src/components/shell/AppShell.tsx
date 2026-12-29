"use client";

import { useEffect, useState } from "react";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileDock } from "./MobileDock";
import { CommandPalette } from "./CommandPalette";
import { MentorWidget } from "@/components/mentor/MentorWidget";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ToastStack } from "@/components/ui/ToastStack";
import styles from "./AppShell.module.css";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state } = usePlatform();
  const [searchOpen, setSearchOpen] = useState(false);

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

  return (
    <div
      className={styles.shell}
      data-app-shell="true"
      data-tema={state.profile.theme}
    >
      <Sidebar onOpenSearch={() => setSearchOpen(true)} />
      <div className={styles.mainCol}>
        <Header onOpenSearch={() => setSearchOpen(true)} />
        <main className={styles.content}>{children}</main>
      </div>
      <MobileDock />
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MentorWidget />
      <CookieBanner />
      <ToastStack />
    </div>
  );
}
