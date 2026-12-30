"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  ChevronDown,
  LogOut,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { Botao } from "@/components/ds";
import { useSignOut } from "@/components/auth/SignOutProvider";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./conta.module.css";

const TIMEZONES = [
  { id: "America/Sao_Paulo", label: "Brasília · GMT−3" },
  { id: "America/Manaus", label: "Manaus · GMT−4" },
  { id: "Europe/Lisbon", label: "Lisboa · GMT+0" },
  { id: "America/New_York", label: "Nova York · GMT−5" },
];

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler arquivo."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const maxSize = 320;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ContaPage() {
  const { state, hydrated, updateProfile, notify } = usePlatform();
  const { signingOut, requestSignOut, setHasUnsavedAccountChanges } =
    useSignOut();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [whatsapp, setWhatsapp] = useState(state.profile.commercialWhatsapp);
  const [timezone, setTimezone] = useState(state.profile.timezone);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  const syncedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hydrated || syncedRef.current) return;
    syncedRef.current = true;
    setName(state.profile.name);
    setEmail(state.profile.email);
    setWhatsapp(state.profile.commercialWhatsapp);
    setTimezone(state.profile.timezone);
  }, [
    hydrated,
    state.profile.name,
    state.profile.email,
    state.profile.commercialWhatsapp,
    state.profile.timezone,
  ]);

  const isDirty =
    name.trim() !== state.profile.name.trim() ||
    email.trim() !== state.profile.email.trim() ||
    whatsapp.trim() !== state.profile.commercialWhatsapp.trim() ||
    timezone !== state.profile.timezone;

  useEffect(() => {
    setHasUnsavedAccountChanges(isDirty);
    return () => setHasUnsavedAccountChanges(false);
  }, [isDirty, setHasUnsavedAccountChanges]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setPhotoMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handlePhotoFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Selecione um arquivo de imagem (PNG, JPG ou WEBP).", "warn");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("A imagem deve ter no máximo 5 MB.", "warn");
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      updateProfile({ avatarUrl: dataUrl });
      setPhotoMenuOpen(false);
    } catch {
      notify("Não foi possível carregar essa imagem.", "warn");
    }
  };

  const handleRemovePhoto = () => {
    updateProfile({ avatarUrl: null });
    setPhotoMenuOpen(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tzObj =
      TIMEZONES.find((t) => t.id === timezone) ?? TIMEZONES[0];
    updateProfile({
      name: name.trim() || state.profile.name,
      email: email.trim() || state.profile.email,
      commercialEmail: email.trim() || state.profile.commercialEmail,
      commercialWhatsapp: whatsapp.trim(),
      timezone: tzObj.id,
      timezoneLabel: tzObj.label,
    });
  };

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Meu Perfil</h1>
          <p className={styles.sub}>
            Atualize sua foto de perfil e seus dados pessoais.
          </p>
        </div>

        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/conta" className="rsd-btn rsd-btn-primary rsd-btn-sm">
            Perfil
          </Link>
          <Link
            href="/conta/privacidade"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
          >
            Privacidade & LGPD
          </Link>
        </nav>
      </header>

      <form onSubmit={handleSave} className={`rsd-card ${styles.card}`}>
        {/* Foto de perfil com dropdown de upload */}
        <div className={styles.avatarSection}>
          <div className={styles.avatarInfo}>
            <span className={styles.avatarCircle}>
              {state.profile.avatarUrl ? (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.name}
                  className={styles.avatarImg}
                />
              ) : (
                state.profile.initials
              )}
            </span>
            <div>
              <div className={styles.avatarName}>{state.profile.name}</div>
              <div className={styles.avatarHint}>
                PNG, JPG ou WEBP · até 5 MB
              </div>
            </div>
          </div>

          <div className={styles.dropdownWrap} ref={dropdownRef}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: "none" }}
              onChange={(e) => {
                void handlePhotoFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              className="rsd-btn rsd-btn-outline rsd-btn-sm"
              aria-expanded={photoMenuOpen}
              onClick={() => setPhotoMenuOpen((v) => !v)}
            >
              <Camera size={15} />
              Foto de perfil
              <ChevronDown size={14} />
            </button>

            {photoMenuOpen && (
              <div className={styles.dropdownMenu} role="menu">
                <div
                  className={`${styles.dropzone} ${
                    dragging ? styles.dropzoneActive : ""
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    void handlePhotoFile(e.dataTransfer.files?.[0]);
                  }}
                >
                  <Upload size={18} color="var(--rsd-marca-texto)" />
                  <span className={styles.dropzoneTitle}>
                    Arraste uma foto ou clique
                  </span>
                  <span className={styles.dropzoneSub}>
                    PNG, JPG ou WEBP (máx. 5 MB)
                  </span>
                </div>

                <button
                  type="button"
                  className={styles.dropdownItem}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  <span>Escolher do dispositivo</span>
                </button>

                {state.profile.avatarUrl && (
                  <button
                    type="button"
                    className={`${styles.dropdownItem} ${styles.dropdownDanger}`}
                    onClick={handleRemovePhoto}
                  >
                    <Trash2 size={15} />
                    <span>Remover foto atual</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dados pessoais */}
        <div className={styles.fieldsGrid}>
          <label className={`${styles.label} ${styles.fieldFull}`}>
            Nome completo
            <input
              type="text"
              className="rsd-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome completo"
              required
            />
          </label>

          <label className={styles.label}>
            E-mail
            <input
              type="email"
              className="rsd-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
              required
            />
          </label>

          <label className={styles.label}>
            WhatsApp / Telefone
            <input
              type="tel"
              className="rsd-input"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(11) 99999-9999"
            />
          </label>

          <label id="fuso" className={`${styles.label} ${styles.fieldFull}`}>
            Fuso horário
            <select
              className="rsd-select"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.id} value={tz.id}>
                  {tz.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={styles.actions}>
          <Botao
            variant="out"
            disabled={signingOut}
            onClick={requestSignOut}
          >
            <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{signingOut ? "Saindo..." : "Sair da conta"}</span>
          </Botao>
          <button type="submit" className="rsd-btn rsd-btn-brand">
            <Save size={15} />
            Salvar alterações
          </button>
        </div>
      </form>
    </div>
  );
}
