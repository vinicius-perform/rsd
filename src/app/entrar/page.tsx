"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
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
      notify("Bem-vindo de volta! Vamos avançar sua 1 hora de hoje.");
      router.push("/inicio");
    } catch {
      setError("Não foi possível entrar agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/inicio" className={styles.brand}>
          <span>{brand.wordmarkPrimary}</span>
          <span className={styles.accent}>{brand.wordmarkAccent}</span>
        </Link>
        <Link href="/suporte" className="rsd-btn rsd-btn-ghost rsd-btn-sm">
          Preciso de ajuda
        </Link>
      </header>

      <main className={styles.center}>
        <div className={styles.box}>
          <div className={styles.header}>
            <h1 className={styles.title}>Entrar</h1>
            <p className={styles.sub}>
              Continue de onde você parou rumo ao seu primeiro cliente de IA.
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="email" className={styles.labelRow}>
                <span>E-mail</span>
              </label>
              <div className={styles.pillBox}>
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
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            {!hasSupabase && (
              <div className={styles.demoNote}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--rsd-marca-texto)" }}>
                  <ShieldCheck size={15} /> Modo Demonstração Ativo
                </strong>
                <p style={{ marginTop: 4 }}>
                  Clique em Entrar para explorar a conta do aluno exemplo (Lucas).
                  Para login real, preencha as chaves do Supabase em <code>.env.local</code>.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rsd-btn rsd-btn-primary rsd-btn-lg"
              style={{ width: "100%" }}
            >
              {loading ? "Entrando..." : "Entrar"}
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
