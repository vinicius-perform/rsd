"use client";

import Link from "next/link";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./CookieBanner.module.css";

export function CookieBanner({
  placement = "right",
}: {
  placement?: "right" | "left";
} = {}) {
  const { state, hydrated, setCookieConsent } = usePlatform();

  if (!hydrated || state.profile.cookieConsent !== null) {
    return null;
  }

  return (
    <section
      className={`${styles.banner} ${placement === "left" ? styles.bannerLeft : ""}`}
      aria-label="Aviso de cookies"
      role="region"
    >
      <p className={styles.text}>
        Usamos cookies necessários para manter seu login e salvar seu progresso.
        Cookies de desempenho só com sua permissão. Detalhes em{" "}
        <Link href="/conta/privacidade" className={styles.link}>
          Privacidade e Cookies
        </Link>
        .
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className="rsd-btn rsd-btn-outline rsd-btn-sm"
          onClick={() => setCookieConsent("necessary")}
        >
          Usar só os necessários
        </button>
        <button
          type="button"
          className="rsd-btn rsd-btn-outline rsd-btn-sm"
          onClick={() => setCookieConsent("all")}
        >
          Aceitar cookies
        </button>
      </div>
    </section>
  );
}
