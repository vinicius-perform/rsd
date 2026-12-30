"use client";

import dynamic from "next/dynamic";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { EntradaRunTrigger } from "./EntradaRSDEngine";
import styles from "./EntradaRSD.module.css";

const EntradaRSDEngine = dynamic(
  () => import("./EntradaRSDEngine").then((m) => m.EntradaRSDEngine),
  { ssr: false }
);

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

/**
 * Provider leve montado no layout raiz.
 * O motor de animação e os SVGs só são carregados sob demanda quando o usuário
 * confirma o login em /entrar, mantendo zero sobrecarga no carregamento inicial.
 */
export function EntradaRSD({ children }: { children: React.ReactNode }) {
  const appRootRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);
  const [trigger, setTrigger] = useState<EntradaRunTrigger | null>(null);

  const iniciarEntrada = useCallback(
    (iconRect: DOMRect, onComplete?: () => void) => {
      seqRef.current += 1;
      setTrigger({
        seq: seqRef.current,
        iconRect,
        onComplete,
      });
    },
    []
  );

  const handleDone = useCallback(() => {
    setTrigger(null);
  }, []);

  const ativa = trigger !== null;

  const value = useMemo<EntradaRSDContextValue>(
    () => ({ ativa, iniciarEntrada }),
    [ativa, iniciarEntrada]
  );

  return (
    <EntradaRSDContext.Provider value={value}>
      <div ref={appRootRef} className={styles.appRoot} data-rsd-app-root="true">
        {children}
      </div>

      {trigger && (
        <EntradaRSDEngine
          appRootRef={appRootRef}
          trigger={trigger}
          onDone={handleDone}
        />
      )}
    </EntradaRSDContext.Provider>
  );
}
