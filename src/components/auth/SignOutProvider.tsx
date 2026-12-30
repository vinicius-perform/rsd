"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Botao } from "@/components/ds";
import { performSignOut } from "@/lib/auth/session";
import { usePlatformNotify } from "@/lib/store/PlatformProvider";
import styles from "./SignOutProvider.module.css";

interface SignOutContextValue {
  signingOut: boolean;
  requestSignOut: () => void;
  hasUnsavedAccountChanges: boolean;
  setHasUnsavedAccountChanges: (dirty: boolean) => void;
}

const SignOutContext = createContext<SignOutContextValue | null>(null);

export function SignOutProvider({ children }: { children: React.ReactNode }) {
  const notify = usePlatformNotify();
  const [signingOut, setSigningOut] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hasUnsavedAccountChanges, setHasUnsavedAccountChanges] =
    useState(false);

  const inFlightRef = useRef(false);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  const executeSignOut = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSigningOut(true);

    const res = await performSignOut();
    if (!res.ok) {
      inFlightRef.current = false;
      setSigningOut(false);
      setConfirmOpen(false);
      notify(res.error, "warn");
      return;
    }

    // Substitui o histórico para impedir que o botão Voltar reabra telas internas
    // e navega direto para /entrar sem acionar EntradaRSD.
    window.location.replace("/entrar");
  }, [notify]);

  const requestSignOut = useCallback(() => {
    if (inFlightRef.current) return;
    if (hasUnsavedAccountChanges) {
      setConfirmOpen(true);
      return;
    }
    void executeSignOut();
  }, [hasUnsavedAccountChanges, executeSignOut]);

  useEffect(() => {
    if (!confirmOpen) return;
    cancelBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !inFlightRef.current) {
        setConfirmOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmOpen]);

  const value = useMemo<SignOutContextValue>(
    () => ({
      signingOut,
      requestSignOut,
      hasUnsavedAccountChanges,
      setHasUnsavedAccountChanges,
    }),
    [signingOut, requestSignOut, hasUnsavedAccountChanges]
  );

  return (
    <SignOutContext.Provider value={value}>
      {children}

      {confirmOpen && (
        <div
          className={styles.scrim}
          onClick={(e) => {
            if (e.target === e.currentTarget && !signingOut) {
              setConfirmOpen(false);
            }
          }}
        >
          <div
            className={styles.dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rsd-sair-titulo"
            aria-describedby="rsd-sair-desc"
          >
            <h2 id="rsd-sair-titulo" className={styles.title}>
              Alterações não salvas
            </h2>
            <p id="rsd-sair-desc" className={styles.desc}>
              Você editou dados em Minha conta sem salvar. Deseja sair mesmo
              assim?
            </p>
            <div className={styles.actions}>
              <Botao
                variant="out"
                disabled={signingOut}
                onClick={() => setConfirmOpen(false)}
                ref={cancelBtnRef}
              >
                Continuar editando
              </Botao>
              <Botao
                variant="blk"
                disabled={signingOut}
                onClick={() => void executeSignOut()}
              >
                {signingOut ? "Saindo..." : "Sair sem salvar"}
              </Botao>
            </div>
          </div>
        </div>
      )}
    </SignOutContext.Provider>
  );
}

export function useSignOut() {
  const ctx = useContext(SignOutContext);
  if (!ctx) {
    throw new Error("useSignOut deve ser usado dentro de SignOutProvider");
  }
  return ctx;
}
