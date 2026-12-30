import {
  isSupabaseConfigured,
  loadSupabaseBrowserClient,
} from "@/lib/supabase/client";

export const DEMO_SESSION_COOKIE = "rsd_demo_session";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie ? document.cookie.split("; ") : [];
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx);
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1));
    }
  }
  return null;
}

export function hasDemoSession(): boolean {
  if (typeof document === "undefined") return true;
  return readCookie(DEMO_SESSION_COOKIE) === "1";
}

export function setDemoSessionActive(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_SESSION_COOKIE}=1; Path=/; SameSite=Lax`;
}

export function clearDemoSession(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export type SignOutResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Função única de encerramento de sessão usada na Sidebar, menu mobile e Minha conta.
 * - Com Supabase configurado: encerra a sessão apenas neste aparelho (scope: "local").
 * - No Modo Demo: apaga apenas o marcador de sessão demo.
 * - Nunca apaga rsd_platform_state_v1 para preservar o progresso do aluno.
 */
export async function performSignOut(): Promise<SignOutResult> {
  try {
    if (isSupabaseConfigured()) {
      const supabase = await loadSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error: "Não foi possível encerrar sua sessão agora. Tente novamente.",
        };
      }
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) {
        return {
          ok: false,
          error: "Não foi possível sair agora. Confira sua conexão e tente novamente.",
        };
      }
    }

    clearDemoSession();
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Não foi possível sair agora. Tente novamente.",
    };
  }
}
