"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  isSupabaseConfigured,
  loadSupabaseBrowserClient,
} from "@/lib/supabase/client";
import { setDemoSessionActive } from "@/lib/auth/session";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { useEntradaRSD } from "@/components/entrada/EntradaRSD";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ToastStack } from "@/components/ui/ToastStack";
import styles from "./entrar.module.css";

const DEMO_PASSWORD = "turmapiloto2026";
const IS_DEV = process.env.NODE_ENV === "development";

export default function EntrarPage() {
  const { state, notify } = usePlatform();
  const { ativa: entradaAtiva, iniciarEntrada } = useEntradaRSD();
  const [email, setEmail] = useState("lucas.mendes@email.com");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);
  const triIconRef = useRef<SVGSVGElement>(null);

  const hasSupabase = isSupabaseConfigured();
  const isDark = state.profile.theme === "escuro";
  const isBusy = loading || entradaAtiva;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isBusy) return;

    submittingRef.current = true;
    setError("");
    setLoading(true);

    try {
      if (hasSupabase) {
        const supabase = await loadSupabaseBrowserClient();
        if (supabase) {
          const { error: authErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (authErr) {
            setError(authErr.message || "E-mail ou senha inválidos.");
            submittingRef.current = false;
            setLoading(false);
            return;
          }
        }
      } else if (password !== DEMO_PASSWORD) {
        setError("E-mail ou senha inválidos.");
        submittingRef.current = false;
        setLoading(false);
        return;
      } else {
        setDemoSessionActive();
      }

      // Login confirmado: mede a posição real do triângulo verde no botão e dispara EntradaRSD
      const iconEl = triIconRef.current;
      const fallbackRect = new DOMRect(
        window.innerWidth / 2 - 6,
        window.innerHeight / 2 - 6,
        12,
        12
      );
      const iconRect = iconEl ? iconEl.getBoundingClientRect() : fallbackRect;
      if (iconEl) {
        iconEl.style.visibility = "hidden";
      }

      iniciarEntrada(iconRect, () => {
        submittingRef.current = false;
        setLoading(false);
        if (iconEl) {
          iconEl.style.visibility = "";
        }
        notify("Bem-vindo de volta! Vamos continuar.");
      });
    } catch {
      setError("Não foi possível entrar agora. Tente novamente.");
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Coluna Esquerda — Login */}
      <section className={styles.leftPane}>
        <header className={styles.top}>
          <Link
            href="/inicio"
            prefetch={false}
            className={styles.brand}
            aria-label="RSD — Rico Sem Diploma"
          >
            <img
              src={
                isDark
                  ? "/brand/rsd-horizontal-escuro.svg"
                  : "/brand/rsd-horizontal-claro.svg"
              }
              alt="RSD — Rico Sem Diploma"
              className={styles.brandImg}
            />
          </Link>

          <Link
            href="/suporte"
            prefetch={false}
            className={styles.helpLink}
            data-gesto="link"
          >
            Preciso de ajuda
          </Link>
        </header>

        <main className={styles.formCenter}>
          <div className={styles.formBox}>
            <div className={styles.header}>
              <h1 className={styles.title}>Entrar</h1>
              <p className={styles.sub}>Continue de onde você parou.</p>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                  E-mail
                </label>
                <div className={styles.pillBox}>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="voce@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={styles.pillInput}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <div className={styles.labelRow}>
                  <label htmlFor="senha" className={styles.label}>
                    Senha
                  </label>
                  <button
                    type="button"
                    data-gesto="link"
                    className={styles.forgot}
                    onClick={() =>
                      notify(
                        "Link de recuperação será enviado via Supabase Auth quando configurado.",
                        "neutral"
                      )
                    }
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className={styles.pillBox}>
                  <input
                    id="senha"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={styles.pillInput}
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className={styles.error} role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className={styles.submitBtn}
              >
                <span>{loading ? "Entrando..." : "Entrar"}</span>
                <svg
                  ref={triIconRef}
                  className={styles.submitTri}
                  viewBox="0 0 30 30"
                  aria-hidden="true"
                >
                  <path fill="#CEF52A" d="M0 0H30V30Z" />
                </svg>
              </button>

              {!hasSupabase && IS_DEV && (
                <p className={styles.demoHint}>
                  <span className={styles.demoDot} aria-hidden="true" />
                  Modo demonstração (desenvolvimento)
                </p>
              )}
            </form>
          </div>
        </main>
      </section>

      {/* Coluna Direita — Painel RSD */}
      <aside className={styles.rightPane} aria-label="Sobre a plataforma RSD">
        <div className={styles.showcaseCard}>
          <svg
            className={styles.heroMark}
            viewBox="0 0 88 100"
            aria-hidden="true"
          >
            <path
              fill="#1C1C21"
              fillRule="evenodd"
              d="M0 0H50L88 38V60A40 40 0 0 1 48 100H0ZM22 22V78H48A18 18 0 0 0 66 60V47L41 22Z"
            />
            <path fill="#CEF52A" d="M58 0H88V30Z" />
          </svg>

          <div className={styles.heroCopy}>
            <h2 className={styles.heroTitle}>
              O Pix não
              <br />
              pede diploma.
            </h2>
            <p className={styles.heroSub}>
              Aprenda IA e ganhe dinheiro
              <br />
              resolvendo problema de verdade.
            </p>
          </div>
        </div>
      </aside>

      <CookieBanner placement="left" />
      <ToastStack />
    </div>
  );
}
