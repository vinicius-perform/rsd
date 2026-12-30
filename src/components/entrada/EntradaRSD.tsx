"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./EntradaRSD.module.css";

// ===== Constantes copiadas literalmente de rsd-animacao-login.html =====
const VW = 704;
const VELOCIDADE = 0.7; // ritmo aprovado: os tempos abaixo rodam a 0,7x
const OUT = "cubic-bezier(.16,1,.3,1)";
const IO = "cubic-bezier(.65,0,.2,1)";
const SWEEP = "cubic-bezier(.45,.05,.4,1)";
// tempos em ms, antes de aplicar VELOCIDADE
const T = {
  voo: 460,
  varre: 900,
  trava: 1300,
  nome: 1240,
  nomeFim: 1700,
  sai: 2020,
  fim: 2760,
} as const;

const DAILY_STORAGE_KEY = "rsd_entrada_ultimo_dia";
const PANEL_WAIT_LIMIT_MS = 5000;
const DARK_FADE_MS = 150;
const REDUCED_FADE_MS = 150;

type EntradaMode = "completa" | "curta" | "reduzida";

interface EntradaRSDContextValue {
  ativa: boolean;
  iniciarEntrada: (iconRect: DOMRect, onComplete?: () => void) => void;
}

const EntradaRSDContext = createContext<EntradaRSDContextValue | null>(null);

export function useEntradaRSD(): EntradaRSDContextValue {
  const ctx = useContext(EntradaRSDContext);
  if (!ctx) {
    throw new Error("useEntradaRSD deve ser usado dentro de EntradaRSD");
  }
  return ctx;
}

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function resolveEntradaMode(): EntradaMode {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return "reduzida";
  }

  let mode: EntradaMode = "completa";
  try {
    const today = getTodayKey();
    const last = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (last === today) {
      mode = "curta";
    } else {
      window.localStorage.setItem(DAILY_STORAGE_KEY, today);
    }
  } catch {
    mode = "completa";
  }
  return mode;
}

function findVisibleLogoDestino(): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>("[data-logo-destino]");
  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

function focusMainContent(): void {
  const mainEl = document.querySelector<HTMLElement>("main");
  if (!mainEl) return;
  const hadTabIndex = mainEl.hasAttribute("tabindex");
  if (!hadTabIndex) {
    mainEl.setAttribute("tabindex", "-1");
  }
  mainEl.focus({ preventScroll: true });
}

function P(x: number, y: number, s: number): string {
  return `translate(${x}px,${y}px) scale(${s})`;
}

function tTri(x: number, y: number, r: number, s: number): string {
  return `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
}

function pl(x: number, y: number, l: number): string {
  return `polygon(${x}px ${y}px,${x + l}px ${y}px,${x + l}px ${y + l}px)`;
}

export function EntradaRSD({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [ativa, setAtiva] = useState(false);

  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const appRootRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const limeRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<SVGSVGElement>(null);
  const cornerRef = useRef<SVGPathElement>(null);
  const nameRef = useRef<SVGSVGElement>(null);
  const triRef = useRef<SVGSVGElement>(null);
  const triPathRef = useRef<SVGPathElement>(null);

  const runIdRef = useRef(0);
  const isRunningRef = useRef(false);
  const navigatedRef = useRef(false);
  const activeAnimsRef = useRef<Animation[]>([]);
  const hiddenDestRef = useRef<HTMLElement | null>(null);
  const waitRafRef = useRef<number | null>(null);
  const waitTimeoutRef = useRef<number | null>(null);
  const resizeHandlerRef = useRef<(() => void) | null>(null);
  const onCompleteRef = useRef<(() => void) | undefined>(undefined);

  const clearWaiters = useCallback(() => {
    if (waitRafRef.current !== null) {
      window.cancelAnimationFrame(waitRafRef.current);
      waitRafRef.current = null;
    }
    if (waitTimeoutRef.current !== null) {
      window.clearTimeout(waitTimeoutRef.current);
      waitTimeoutRef.current = null;
    }
  }, []);

  const cleanupAll = useCallback(
    (shouldFocusContent: boolean) => {
      runIdRef.current += 1;
      isRunningRef.current = false;
      clearWaiters();

      if (resizeHandlerRef.current) {
        window.removeEventListener("resize", resizeHandlerRef.current);
        resizeHandlerRef.current = null;
      }

      activeAnimsRef.current.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // ignora animação já finalizada
        }
      });
      activeAnimsRef.current = [];

      const cover = coverRef.current;
      const lime = limeRef.current;
      const logo = logoRef.current;
      const appRoot = appRootRef.current;
      const word = wordRef.current;
      const corner = cornerRef.current;
      const name = nameRef.current;
      const tri = triRef.current;
      const triPath = triPathRef.current;

      if (cover) {
        cover.style.visibility = "hidden";
        cover.style.opacity = "0";
      }
      if (lime) {
        lime.style.visibility = "hidden";
        lime.style.clipPath = "";
      }
      if (logo) {
        logo.style.visibility = "hidden";
        logo.style.opacity = "";
        logo.style.transform = "";
      }
      if (word) {
        word.style.clipPath = "";
        word.style.transform = "";
        word.style.opacity = "";
      }
      if (corner) {
        corner.style.transform = "";
      }
      if (name) {
        name.style.clipPath = "";
        name.style.opacity = "";
      }
      if (tri) {
        tri.style.opacity = "";
      }
      if (triPath) {
        triPath.style.transform = "";
      }
      if (appRoot) {
        appRoot.classList.remove(styles.appRootReveal);
        appRoot.style.clipPath = "";
      }

      if (hiddenDestRef.current) {
        hiddenDestRef.current.style.visibility = "";
        hiddenDestRef.current.style.opacity = "";
        hiddenDestRef.current = null;
      }

      document.documentElement.removeAttribute("data-entrada-sem-vt");
      document.documentElement.style.overflow = "";
      setAtiva(false);

      const doneCb = onCompleteRef.current;
      onCompleteRef.current = undefined;
      doneCb?.();

      if (shouldFocusContent) {
        window.requestAnimationFrame(() => {
          focusMainContent();
        });
      }
    },
    [clearWaiters]
  );

  // Limpa tudo ao desmontar
  useEffect(() => {
    return () => {
      cleanupAll(false);
    };
  }, [cleanupAll]);

  const waitForPanelReady = useCallback(
    (runId: number): Promise<HTMLElement | null> => {
      return new Promise((resolve) => {
        const check = () => {
          if (runIdRef.current !== runId) {
            resolve(null);
            return;
          }
          if (pathnameRef.current === "/inicio") {
            const dest = findVisibleLogoDestino();
            if (dest) {
              clearWaiters();
              // Aguarda 1 frame para garantir layout do painel estabilizado
              waitRafRef.current = window.requestAnimationFrame(() => {
                waitRafRef.current = null;
                if (runIdRef.current !== runId) {
                  resolve(null);
                  return;
                }
                resolve(findVisibleLogoDestino());
              });
              return;
            }
          }
          waitRafRef.current = window.requestAnimationFrame(check);
        };

        waitTimeoutRef.current = window.setTimeout(() => {
          clearWaiters();
          resolve(null);
        }, PANEL_WAIT_LIMIT_MS);

        check();
      });
    },
    [clearWaiters]
  );

  const iniciarEntrada = useCallback(
    (iconRect: DOMRect, onComplete?: () => void) => {
      const cover = coverRef.current;
      const lime = limeRef.current;
      const logo = logoRef.current;
      const word = wordRef.current;
      const corner = cornerRef.current;
      const name = nameRef.current;
      const tri = triRef.current;
      const triPath = triPathRef.current;
      const appRoot = appRootRef.current;

      if (
        !cover ||
        !lime ||
        !logo ||
        !word ||
        !corner ||
        !name ||
        !tri ||
        !triPath ||
        !appRoot
      ) {
        router.push("/inicio");
        onComplete?.();
        return;
      }

      // Evita disparos simultâneos (inclusive clique duplo no mesmo frame)
      if (isRunningRef.current) return;
      isRunningRef.current = true;
      navigatedRef.current = false;

      const navigateOnce = () => {
        if (navigatedRef.current) return;
        navigatedRef.current = true;
        router.push("/inicio");
      };

      const mode = resolveEntradaMode();
      const runId = ++runIdRef.current;
      onCompleteRef.current = onComplete;
      setAtiva(true);

      // Desativa View Transitions somente nesta navegação e oculta barra de rolagem durante a camada
      document.documentElement.setAttribute("data-entrada-sem-vt", "true");
      document.documentElement.style.overflow = "hidden";

      // Monitora resize durante a animação: se mudar o tamanho, finaliza direto no painel
      const startW = window.innerWidth;
      const startH = window.innerHeight;
      const onResize = () => {
        if (window.innerWidth !== startW || window.innerHeight !== startH) {
          navigateOnce();
          cleanupAll(true);
        }
      };
      resizeHandlerRef.current = onResize;
      window.addEventListener("resize", onResize);

      const pushAnim = (
        el: Element,
        keyframes: Keyframe[],
        t0: number,
        t1: number,
        easing: string,
        fill: FillMode,
        playbackRate: number
      ): Animation => {
        const anim = el.animate(keyframes, {
          delay: t0,
          duration: Math.max(1, t1 - t0),
          easing,
          fill,
        });
        anim.playbackRate = playbackRate;
        activeAnimsRef.current.push(anim);
        return anim;
      };

      // ===== MODO REDUZIDO (prefers-reduced-motion: reduce) -> apenas fade de 150ms =====
      if (mode === "reduzida") {
        cover.style.visibility = "visible";
        cover.style.opacity = "1";
        navigateOnce();

        void waitForPanelReady(runId).then((dest) => {
          if (runIdRef.current !== runId) return;
          if (!dest) {
            cleanupAll(true);
            return;
          }
          window.scrollTo(0, 0);
          const fadeOut = pushAnim(
            cover,
            [{ opacity: 1 }, { opacity: 0 }],
            0,
            REDUCED_FADE_MS,
            "ease-out",
            "forwards",
            1
          );
          fadeOut.finished
            .then(() => {
              if (runIdRef.current === runId) cleanupAll(true);
            })
            .catch(() => {});
        });
        return;
      }

      // ===== Geometria idêntica ao arquivo de referência =====
      const w = startW;
      const h = startH;
      const W = Math.min(w * 0.84, 760);
      const k = W / VW;
      const H = 100 * k;
      const x0 = (w - W) / 2;
      const y0 = (h - H) / 2;
      const xs = (w - 264 * k) / 2; // sigla centralizada
      const u = 100 / VW;
      const tx = x0 + 234 * k;
      const ty = y0;
      const a = 30 * k;
      const Lg = w + h + 400;
      const big = pl(w + 100 - Lg, -100, Lg);

      logo.style.width = `${W}px`;
      logo.style.height = `${H}px`;
      logo.style.left = "0px";
      logo.style.top = "0px";
      logo.style.opacity = "1";
      logo.style.visibility = "visible";
      cover.style.visibility = "visible";
      lime.style.visibility = "hidden";

      // Pré-carrega /inicio imediatamente; navega por trás da camada assim que o cover branco atingir opacidade 1
      router.prefetch("/inicio");

      // Função que executa a Fase B (revelação triangular do painel + pouso da logo)
      const runRevealAndDock = (
        dest: HTMLElement,
        isShort: boolean
      ): void => {
        if (runIdRef.current !== runId) return;

        window.scrollTo(0, 0);

        // Promove o painel real para a camada revelada por clip-path (z-index entre #lime e #logo)
        const startPanelClip = pl(tx + a * 0.66, ty + a * 0.33, 0);
        appRoot.classList.add(styles.appRootReveal);
        appRoot.style.clipPath = startPanelClip;

        // Mede a posição real do destino na hora
        const sl = dest.getBoundingClientRect();
        dest.style.visibility = "hidden";
        hiddenDestRef.current = dest;

        // Calcula destino da logo (horizontal 704:100 exato; se sidebar recolhida com símbolo, alinha o D)
        const isCompactSymbol = sl.width / Math.max(1, sl.height) < 2;
        const destScale = isCompactSymbol ? sl.height / H : sl.width / W;
        const destX = isCompactSymbol
          ? sl.left - 176 * k * destScale
          : sl.left;
        const destY = sl.top;

        // Limpa animações antigas de #logo e #tri/#triPath mantendo estado visual na transição
        lime.style.visibility = "visible";
        lime.style.clipPath = pl(tx, ty, a);

        const rate = isShort ? 1 : VELOCIDADE;
        // Completa: tempos exatos relativos a T.sai (740ms até T.fim, 1000ms até fim do pop-in)
        // Curta: 840ms (somando 160ms da entrada = 1000ms total em tempo real)
        const dLogoEnd = isShort ? 420 : T.fim - 240 - T.sai; // 500
        const dPanelStart = isShort ? 160 : 190;
        const dPanelEnd = isShort ? 622 : T.fim - T.sai; // 740
        const dLimeEnd = isShort ? 571 : T.fim - 60 - T.sai; // 680
        const dTriShow = isShort ? 588 : T.fim - 40 - T.sai; // 700
        const dTriShowEnd = isShort ? 605 : T.fim - 20 - T.sai; // 720
        const dTriPopEnd = isShort ? 840 : T.fim + 260 - T.sai; // 1000

        // Triângulo some da logo ao virar a janela do painel
        pushAnim(tri, [{ opacity: 1 }, { opacity: 0 }], 0, 1, "linear", "forwards", rate);

        // Camada lime expande a partir do triângulo
        pushAnim(
          lime,
          [{ clipPath: pl(tx, ty, a) }, { clipPath: big }],
          0,
          dLimeEnd,
          "cubic-bezier(.7,0,.25,1)",
          "both",
          rate
        );

        // Painel real revelado por clip-path triangular
        pushAnim(
          appRoot,
          [{ clipPath: startPanelClip }, { clipPath: big }],
          dPanelStart,
          dPanelEnd,
          "cubic-bezier(.7,0,.25,1)",
          "both",
          rate
        );

        // Logo vai do centro para a posição real do menu
        pushAnim(
          logo,
          [
            {
              transform: P(x0, y0, 1),
              offset: 0,
              easing: "cubic-bezier(.4,0,.1,1)",
            },
            {
              transform: P(destX, destY, destScale),
              offset: dLogoEnd / dPanelEnd,
            },
            {
              transform: P(destX, destY, destScale),
              offset: 1,
            },
          ],
          0,
          dPanelEnd,
          "linear",
          "both",
          rate
        );

        // Se destino for o símbolo recolhido, esconde o texto durante o voo
        if (isCompactSymbol) {
          pushAnim(name, [{ opacity: 1 }, { opacity: 0 }], 0, dLogoEnd * 0.6, "ease-out", "forwards", rate);
        }

        // Triângulo reaparece no menu com pop elástico
        pushAnim(
          tri,
          [{ opacity: 0 }, { opacity: 1 }],
          dTriShow,
          dTriShowEnd,
          "linear",
          "forwards",
          rate
        );

        const popAnim = pushAnim(
          triPath,
          [
            { transform: tTri(9, -9, 0, 0) },
            { transform: tTri(0, 0, 0, 1) },
          ],
          dTriShow,
          dTriPopEnd,
          "cubic-bezier(.3,1.5,.5,1)",
          "forwards",
          rate
        );

        popAnim.finished
          .then(() => {
            if (runIdRef.current !== runId) return;

            const isDark =
              document.documentElement.getAttribute("data-tema") === "escuro";

            if (!isDark && !isCompactSymbol) {
              // Tema claro: pousa exatamente na logo real do menu sem salto
              cleanupAll(true);
              return;
            }

            // Tema escuro (ou sidebar recolhida): remove cover/lime/clip-path e faz fade de 150ms
            // para a versão clara da logo real no menu
            cover.style.visibility = "hidden";
            lime.style.visibility = "hidden";
            appRoot.classList.remove(styles.appRootReveal);
            appRoot.style.clipPath = "";

            dest.style.visibility = "";
            dest.style.opacity = "0";

            const destFade = pushAnim(
              dest,
              [{ opacity: 0 }, { opacity: 1 }],
              0,
              DARK_FADE_MS,
              "ease-out",
              "forwards",
              1
            );
            const logoFade = pushAnim(
              logo,
              [{ opacity: 1 }, { opacity: 0 }],
              0,
              DARK_FADE_MS,
              "ease-out",
              "forwards",
              1
            );

            Promise.all([destFade.finished, logoFade.finished])
              .then(() => {
                if (runIdRef.current === runId) cleanupAll(true);
              })
              .catch(() => {});
          })
          .catch(() => {});
      };

      // ===== MODO CURTO (1 segundo total: 160ms entrada montada + 840ms abertura/pouso) =====
      if (mode === "curta") {
        // Logo já aparece montada no centro
        word.style.clipPath = "";
        word.style.transform = "none";
        corner.style.transform = "scale(0)";
        name.style.clipPath = "";
        tri.style.opacity = "1";
        triPath.style.transform = tTri(0, 0, 0, 1);
        logo.style.transform = P(x0, y0, 1);

        const coverAnim = pushAnim(cover, [{ opacity: 0 }, { opacity: 1 }], 0, 160, "ease-out", "both", 1);
        const introAnim = pushAnim(
          logo,
          [{ opacity: 0 }, { opacity: 1 }],
          0,
          160,
          "ease-out",
          "both",
          1
        );

        Promise.all([coverAnim.finished, introAnim.finished])
          .then(async () => {
            if (runIdRef.current !== runId) return;
            navigateOnce();
            const dest = await waitForPanelReady(runId);
            if (runIdRef.current !== runId) return;
            if (!dest) {
              cleanupAll(true);
              return;
            }
            runRevealAndDock(dest, true);
          })
          .catch(() => {});
        return;
      }

      // ===== MODO COMPLETO (1º login do dia) — 100% fiel ao rsd-animacao-login.html =====
      const bx = (iconRect.left + iconRect.width / 2 - xs) / k - 249;
      const by = (iconRect.top + iconRect.height / 2 - y0) / k - 15;
      const o = (v: number) => v / T.trava;
      const c = (p: number) =>
        `polygon(-5% -20%,${p - 5}% -20%,${p}% 50%,${p - 5}% 120%,-5% 120%)`;
      const n = (p: number) => `inset(-20% ${100 - p}% -20% ${280 * u}%)`;

      // Cover branco cobre o login; navega para /inicio assim que o cover fica 100% opaco
      const coverAnim = pushAnim(
        cover,
        [{ opacity: 0 }, { opacity: 1 }],
        0,
        220,
        "ease-out",
        "both",
        VELOCIDADE
      );
      coverAnim.finished
        .then(() => {
          if (runIdRef.current === runId) {
            navigateOnce();
          }
        })
        .catch(() => {});

      // Conjunto da logo (Fase A: centro -> abre espaço para o nome -> segura até T.sai)
      const stageALogo = pushAnim(
        logo,
        [
          { transform: P(xs, y0, 1), offset: 0, easing: IO },
          { transform: P(xs, y0, 1), offset: T.nome / T.sai, easing: OUT },
          { transform: P(x0, y0, 1), offset: T.nomeFim / T.sai },
          { transform: P(x0, y0, 1), offset: 1 },
        ],
        0,
        T.sai,
        "linear",
        "both",
        VELOCIDADE
      );

      // Triângulo: sai do botão, vira seta, puxa as letras, trava e gira
      pushAnim(
        triPath,
        [
          {
            transform: tTri(bx, by, 0, iconRect.width / (30 * k)),
            offset: 0,
            easing: IO,
          },
          { transform: tTri(-289, 35, 45, 1.25), offset: o(T.voo), easing: SWEEP },
          {
            transform: tTri(66, 35, 45, 1.25),
            offset: o(T.varre),
            easing: "cubic-bezier(.3,0,.3,1)",
          },
          {
            transform: tTri(16, -16, 180, 1.12),
            offset: o(1090),
            easing: "cubic-bezier(.5,0,.2,1)",
          },
          {
            transform: tTri(-1.5, 1.5, 366, 1),
            offset: o(1230),
            easing: "ease-out",
          },
          { transform: tTri(0, 0, 360, 1), offset: 1 },
        ],
        0,
        T.trava,
        "linear",
        "both",
        VELOCIDADE
      );

      // Varredura da sigla RSD
      pushAnim(
        word,
        [{ clipPath: c(-40 * u) }, { clipPath: c(315 * u) }],
        T.voo,
        T.varre,
        SWEEP,
        "both",
        VELOCIDADE
      );

      // Canto preto do D encolhe enquanto o triângulo trava
      pushAnim(
        corner,
        [{ transform: "scale(1)" }, { transform: "scale(0)" }],
        1070,
        1200,
        "ease-in",
        "both",
        VELOCIDADE
      );

      // Impacto sutil da sigla quando o triângulo encaixa
      pushAnim(
        word,
        [
          { transform: "none" },
          { transform: `translate(${-3 * k}px,${3 * k}px)`, offset: 0.3 },
          { transform: "none" },
        ],
        1180,
        1480,
        OUT,
        "both",
        VELOCIDADE
      );

      // Nome "Rico Sem Diploma" desliza para fora
      pushAnim(
        name,
        [{ clipPath: n(280 * u) }, { clipPath: n(101) }],
        T.nome,
        T.nomeFim,
        OUT,
        "both",
        VELOCIDADE
      );

      // Ao atingir T.sai, verifica se /inicio está pronto; se não estiver, segura parada (máx. 5s)
      stageALogo.finished
        .then(async () => {
          if (runIdRef.current !== runId) return;
          const dest = await waitForPanelReady(runId);
          if (runIdRef.current !== runId) return;
          if (!dest) {
            // Limite de 5 segundos atingido: mostra o painel sem animação
            cleanupAll(true);
            return;
          }
          runRevealAndDock(dest, false);
        })
        .catch(() => {});
    },
    [cleanupAll, router, waitForPanelReady]
  );

  return (
    <EntradaRSDContext.Provider value={{ ativa, iniciarEntrada }}>
      <div ref={appRootRef} className={styles.appRoot} data-rsd-app-root="true">
        {children}
      </div>

      {/* Camadas de animação vivas acima de /entrar e do AppShell */}
      <div
        ref={coverRef}
        className={`${styles.full} ${styles.cover}`}
        aria-hidden="true"
      />
      <div
        ref={limeRef}
        className={`${styles.full} ${styles.lime}`}
        aria-hidden="true"
      />
      <div ref={logoRef} className={styles.logo} aria-hidden="true">
        {/* Sigla RSD + canto preto do D */}
        <svg ref={wordRef} className={styles.logoSvg} viewBox="0 0 704 100">
          <path
            fill="#0E0E11"
            fillRule="evenodd"
            d="M0 0H46A33 33 0 0 1 57 64.2L80 100H54L33.5 66H22V100H0ZM22 21V46H45A12.5 12.5 0 0 0 45 21Z"
          />
          <g transform="translate(88 0)">
            <path
              fill="none"
              stroke="#0E0E11"
              strokeWidth="21.5"
              d="M72 10.75H31.5A19.6 19.6 0 0 0 31.5 50H44.5A19.6 19.6 0 0 1 44.5 89.25H3"
            />
          </g>
          <g transform="translate(176 0)" fill="#0E0E11">
            <path
              fillRule="evenodd"
              d="M0 0H50L88 38V60A40 40 0 0 1 48 100H0ZM22 22V78H48A18 18 0 0 0 66 60V47L41 22Z"
            />
            <path
              ref={cornerRef}
              className={styles.corner}
              d="M49.5 0H88V38.5Z"
            />
          </g>
        </svg>

        {/* Divisor + Rico Sem Diploma */}
        <svg ref={nameRef} className={styles.logoSvg} viewBox="0 0 704 100">
          <rect x="290" width="1.5" height="100" fill="#0E0E11" opacity=".22" />
          <g
            fill="#0E0E11"
            transform="translate(318.00 66) scale(0.04600 -0.04600)"
          >
            <path
              transform="translate(0.0 0)"
              d="M80 0V710H377Q454 710 510.0 684.0Q566 658 597.0 610.0Q628 562 628 497Q628 448 607.0 410.0Q586 372 550.5 349.0Q515 326 472 321L467 331Q536 331 573.5 300.0Q611 269 616 205L634 0H502L487 186Q484 228 460.0 248.0Q436 268 380 268H210V0ZM210 382H369Q428 382 461.0 410.0Q494 438 494 489Q494 541 460.5 569.0Q427 597 363 597H210Z"
            />
            <path
              transform="translate(662.9 0)"
              d="M70 0V534H198V0ZM68 605V719H201V605Z"
            />
            <path
              transform="translate(905.8 0)"
              d="M302 -12Q222 -12 163.0 22.5Q104 57 71.5 120.0Q39 183 39 267Q39 351 71.5 413.5Q104 476 163.0 511.0Q222 546 302 546Q370 546 423.0 522.0Q476 498 509.5 453.5Q543 409 551 345L419 338Q411 389 379.5 415.5Q348 442 302 442Q240 442 206.0 395.5Q172 349 172 267Q172 184 206.0 138.0Q240 92 302 92Q349 92 380.5 119.0Q412 146 419 203L551 197Q543 133 510.0 86.0Q477 39 424.0 13.5Q371 -12 302 -12Z"
            />
            <path
              transform="translate(1459.7 0)"
              d="M302 -12Q223 -12 163.5 22.5Q104 57 71.5 120.0Q39 183 39 267Q39 352 71.5 414.5Q104 477 163.5 511.5Q223 546 302 546Q381 546 440.0 511.5Q499 477 531.5 414.5Q564 352 564 267Q564 183 531.5 120.0Q499 57 440.0 22.5Q381 -12 302 -12ZM302 92Q364 92 397.5 138.0Q431 184 431 267Q431 349 397.5 395.5Q364 442 302 442Q240 442 206.0 395.5Q172 349 172 267Q172 184 206.0 138.0Q240 92 302 92Z"
            />
            <path transform="translate(2036.7 0)" d="" />
            <path
              transform="translate(2246.6 0)"
              d="M348 -16Q260 -16 196.0 15.0Q132 46 95.5 101.5Q59 157 53 231L185 239Q191 193 211.5 161.0Q232 129 266.5 112.5Q301 96 350 96Q392 96 421.5 106.5Q451 117 466.5 137.5Q482 158 482 188Q482 215 469.0 236.5Q456 258 419.0 275.5Q382 293 309 310Q221 330 168.0 355.5Q115 381 91.0 419.5Q67 458 67 516Q67 578 98.0 625.5Q129 673 186.0 699.5Q243 726 323 726Q408 726 467.0 695.5Q526 665 560.0 612.0Q594 559 602 490L471 484Q466 523 447.5 552.0Q429 581 397.5 597.5Q366 614 321 614Q265 614 232.5 588.5Q200 563 200 521Q200 492 213.5 473.0Q227 454 262.0 440.5Q297 427 360 412Q455 392 511.0 361.0Q567 330 591.0 289.0Q615 248 615 195Q615 130 582.0 82.5Q549 35 489.0 9.5Q429 -16 348 -16Z"
            />
            <path
              transform="translate(2888.5 0)"
              d="M301 -12Q221 -12 162.0 22.5Q103 57 71.0 120.0Q39 183 39 267Q39 351 71.0 413.5Q103 476 161.5 511.0Q220 546 298 546Q374 546 431.5 512.0Q489 478 520.0 414.0Q551 350 551 260V231H172Q176 161 210.5 125.5Q245 90 302 90Q345 90 373.5 109.5Q402 129 413 164L544 156Q522 78 457.5 33.0Q393 -12 301 -12ZM172 317H419Q415 382 382.0 413.5Q349 445 298 445Q247 445 213.5 412.0Q180 379 172 317Z"
            />
            <path
              transform="translate(3453.4 0)"
              d="M70 0V534H186L190 403L178 409Q187 452 209.5 482.5Q232 513 264.5 529.5Q297 546 336 546Q404 546 446.0 507.5Q488 469 499 402H482Q491 449 513.0 480.5Q535 512 568.5 529.0Q602 546 644 546Q699 546 739.0 522.5Q779 499 800.5 454.0Q822 409 822 343V0H694V310Q694 376 671.5 409.0Q649 442 603 442Q572 442 550.0 426.0Q528 410 516.5 379.5Q505 349 505 306V0H386V306Q386 372 366.0 407.0Q346 442 297 442Q266 442 244.5 426.0Q223 410 210.5 379.5Q198 349 198 306V0Z"
            />
            <path transform="translate(4319.3 0)" d="" />
            <path
              transform="translate(4529.2 0)"
              d="M80 0V710H316Q486 710 577.5 617.5Q669 525 669 354Q669 184 579.0 92.0Q489 0 322 0ZM210 113H316Q427 113 481.0 173.0Q535 233 535 354Q535 477 481.0 537.0Q427 597 316 597H210Z"
            />
            <path
              transform="translate(5211.1 0)"
              d="M70 0V534H198V0ZM68 605V719H201V605Z"
            />
            <path
              transform="translate(5454.0 0)"
              d="M70 -150V534H193L196 420L183 426Q203 485 248.5 515.5Q294 546 355 546Q431 546 481.5 508.0Q532 470 557.0 407.0Q582 344 582 267Q582 190 556.5 127.0Q531 64 480.5 26.0Q430 -12 354 -12Q314 -12 279.5 2.0Q245 16 220.5 42.0Q196 68 186 103L198 113V-150ZM324 92Q382 92 415.5 138.5Q449 185 449 267Q449 349 415.5 395.5Q382 442 324 442Q285 442 257.0 422.5Q229 403 213.5 364.0Q198 325 198 267Q198 209 213.0 170.0Q228 131 256.5 111.5Q285 92 324 92Z"
            />
            <path
              transform="translate(6049.0 0)"
              d="M198 0Q140 0 105.0 30.0Q70 60 70 126V710H198V139Q198 119 208.5 109.0Q219 99 238 99H277V0Z"
            />
            <path
              transform="translate(6319.9 0)"
              d="M302 -12Q223 -12 163.5 22.5Q104 57 71.5 120.0Q39 183 39 267Q39 352 71.5 414.5Q104 477 163.5 511.5Q223 546 302 546Q381 546 440.0 511.5Q499 477 531.5 414.5Q564 352 564 267Q564 183 531.5 120.0Q499 57 440.0 22.5Q381 -12 302 -12ZM302 92Q364 92 397.5 138.0Q431 184 431 267Q431 349 397.5 395.5Q364 442 302 442Q240 442 206.0 395.5Q172 349 172 267Q172 184 206.0 138.0Q240 92 302 92Z"
            />
            <path
              transform="translate(6896.8 0)"
              d="M70 0V534H186L190 403L178 409Q187 452 209.5 482.5Q232 513 264.5 529.5Q297 546 336 546Q404 546 446.0 507.5Q488 469 499 402H482Q491 449 513.0 480.5Q535 512 568.5 529.0Q602 546 644 546Q699 546 739.0 522.5Q779 499 800.5 454.0Q822 409 822 343V0H694V310Q694 376 671.5 409.0Q649 442 603 442Q572 442 550.0 426.0Q528 410 516.5 379.5Q505 349 505 306V0H386V306Q386 372 366.0 407.0Q346 442 297 442Q266 442 244.5 426.0Q223 410 210.5 379.5Q198 349 198 306V0Z"
            />
            <path
              transform="translate(7762.7 0)"
              d="M225 -12Q141 -12 90.0 26.5Q39 65 39 134Q39 203 82.0 242.0Q125 281 213 298L390 333Q390 390 364.0 418.5Q338 447 287 447Q241 447 214.5 425.5Q188 404 178 364L48 370Q64 455 126.0 500.5Q188 546 287 546Q401 546 459.5 488.5Q518 431 518 324V130Q518 109 525.5 101.0Q533 93 548 93H565V0Q559 -2 545.5 -3.0Q532 -4 518 -4Q485 -4 459.0 6.5Q433 17 419.0 43.5Q405 70 405 116L416 108Q408 73 381.5 45.5Q355 18 315.0 3.0Q275 -12 225 -12ZM251 81Q294 81 325.0 98.0Q356 115 373.0 145.0Q390 175 390 216V246L252 218Q209 209 190.5 191.5Q172 174 172 146Q172 115 192.5 98.0Q213 81 251 81Z"
            />
          </g>
        </svg>

        {/* Triângulo verde do canto do D */}
        <svg ref={triRef} className={styles.logoSvg} viewBox="0 0 704 100">
          <path
            ref={triPathRef}
            className={styles.triPath}
            fill="#CEF52A"
            d="M234 0H264V30Z"
          />
        </svg>
      </div>
    </EntradaRSDContext.Provider>
  );
}
