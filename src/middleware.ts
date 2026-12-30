import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/entrar", "/proposta", "/api"];
const DEMO_SESSION_COOKIE = "rsd_demo_session";

function applyNoStore(response: NextResponse) {
  response.headers.set(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private"
  );
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const pathname = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((prefix) => pathname.startsWith(prefix));

  // Modo Demo (sem variáveis Supabase configuradas): exige marcador simples de sessão
  if (!url || !key) {
    if (isPublic) {
      return NextResponse.next();
    }

    const demoActive =
      request.cookies.get(DEMO_SESSION_COOKIE)?.value === "1";

    if (!demoActive) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/entrar";
      if (pathname !== "/" && pathname !== "/inicio") {
        redirectUrl.searchParams.set("proximo", pathname);
      }
      return applyNoStore(NextResponse.redirect(redirectUrl));
    }

    return applyNoStore(NextResponse.next());
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options?: Parameters<typeof response.cookies.set>[2];
        }[]
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isPublic) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/entrar";
    if (pathname !== "/" && pathname !== "/inicio") {
      redirectUrl.searchParams.set("proximo", pathname);
    }
    return applyNoStore(NextResponse.redirect(redirectUrl));
  }

  if (!isPublic) {
    return applyNoStore(response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)",
  ],
};
