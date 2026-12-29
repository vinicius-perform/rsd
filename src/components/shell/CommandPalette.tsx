"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { ALL_SEARCHABLE_ROUTES } from "@/config/navigation";
import styles from "./CommandPalette.module.css";

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_SEARCHABLE_ROUTES;
    return ALL_SEARCHABLE_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.section.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [query]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setSelectedIndex(0);
      return;
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) =>
          results.length === 0 ? 0 : (i + 1) % results.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) =>
          results.length === 0 ? 0 : (i - 1 + results.length) % results.length
        );
      } else if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        router.push(results[selectedIndex].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, selectedIndex, router, onClose]);

  if (!open) return null;

  return (
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Buscar área da plataforma"
    >
      <div className={styles.dialog}>
        <div className={styles.searchRow}>
          <Search size={18} className={styles.icon} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar área, módulo, agente ou ferramenta..."
            className={styles.input}
          />
          <button type="button" onClick={onClose} className={styles.esc}>
            ESC
          </button>
        </div>

        <div className={styles.list}>
          {results.length === 0 ? (
            <div className={styles.empty}>
              <p>Nenhuma área encontrada para &ldquo;{query}&rdquo;.</p>
              <p className={styles.emptyHint}>
                Esta busca encontra áreas e páginas da plataforma. Para procurar
                um negócio específico ou proposta, use o filtro interno de Lista
                dos 20, CRM ou Propostas.
              </p>
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.href}
                type="button"
                className={`${styles.item} ${idx === selectedIndex ? styles.itemSelected : ""}`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => {
                  router.push(item.href);
                  onClose();
                }}
              >
                <div className={styles.itemMain}>
                  <div className={styles.itemTitleRow}>
                    <span className={styles.itemLabel}>{item.label}</span>
                    <span className={styles.itemSection}>{item.section}</span>
                  </div>
                  <p className={styles.itemDesc}>{item.description}</p>
                </div>
                <ArrowRight size={15} className={styles.icon} />
              </button>
            ))
          )}
        </div>

        <div className={styles.footer}>
          <span>Navegar: ↑ ↓ · Abrir: Enter</span>
          <span>{results.length} áreas</span>
        </div>
      </div>
    </div>
  );
}
