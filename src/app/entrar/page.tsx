"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { CookieBanner } from "@/components/ui/CookieBanner";
import { ToastStack } from "@/components/ui/ToastStack";
import styles from "./entrar.module.css";

export default function EntrarPage() {
  const router = useRouter();
  const { brand, notify } = usePlatform();
  const [email, setEmail] = useState("lucas.mendes@email.com");
  const [password, setPassword] = useState("turmapiloto2026");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const hasSupabase = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (hasSupabase) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          const { error: authErr } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (authErr) {
            setError(authErr.message || "E-mail ou senha inválidos.");
            setLoading(false);
            return;
          }
        }
      }
      notify("Bem-vindo de volta! Vamos continuar.");
      router.push("/inicio");
    } catch {
      setError("Não foi possível entrar agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden="true">
        <span className={styles.orbPrimary} />
        <span className={styles.orbSecondary} />
      </div>

      <header className={styles.top}>
        <Link href="/inicio" className={styles.brand}>
          <span>{brand.wordmarkPrimary}</span>
          <span className={styles.accent}>{brand.wordmarkAccent}</span>
        </Link>
        <Link
          href="/suporte"
          className={`rsd-btn rsd-btn-ghost rsd-btn-sm ${styles.helpLink}`}
        >
          Preciso de ajuda
        </Link>
      </header>

      <main className={styles.center}>
        <div className={styles.box}>
          <div className={styles.header}>
            <span className={styles.popupPill}>
              <span className={styles.popupDot} aria-hidden="true" />
              Área do Aluno
            </span>
            <h1 className={styles.title}>Bem-vindo de volta</h1>
            <p className={styles.sub}>
              Acesse sua conta para continuar de onde você parou.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email" className={styles.labelRow}>
                <span>E-mail</span>
              </label>
              <div className={styles.pillBox}>
                <Mail size={17} className={styles.fieldIcon} />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={styles.pillInput}
                />
              </div>
            </div>

            <div className={styles.field}>
              <div className={styles.labelRow}>
                <label htmlFor="senha">Senha</label>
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
                <Lock size={17} className={styles.fieldIcon} />
                <input
                  id="senha"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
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

            {error && <div className={styles.error}>{error}</div>}

            {!hasSupabase && (
              <div className={styles.demoNote}>
                <strong
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    color: "var(--rsd-marca-texto)",
                  }}
                >
                  <ShieldCheck size={14} /> Modo Demonstração Ativo
                </strong>
                <p style={{ marginTop: 4 }}>
                  Clique em Entrar para explorar a conta exemplo (Lucas). Para
                  login real, configure as chaves do Supabase em{" "}
                  <code>.env.local</code>.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`rsd-btn rsd-btn-primary rsd-btn-lg ${styles.submitBtn}`}
              data-gesto="linha"
            >
              <span>{loading ? "Entrando..." : "Entrar"}</span>
              {!loading && (
                <span data-seta>
                  <ArrowRight size={17} />
                </span>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className={styles.footer}>{brand.footerPoweredBy}</footer>

      <CookieBanner />
      <ToastStack />
    </div>
  );
}
