import type { SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/**
 * Carrega @supabase/ssr sob demanda apenas quando o Supabase está configurado
 * e uma ação de autenticação realmente acontece no navegador.
 */
export async function loadSupabaseBrowserClient(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  const { createBrowserClient } = await import("@supabase/ssr");
  return createBrowserClient(url, key);
}
