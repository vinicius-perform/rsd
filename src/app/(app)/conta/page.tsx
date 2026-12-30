"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { Abas, Botao, Campo, CampoSelect } from "@/components/ds";
import { useSignOut } from "@/components/auth/SignOutProvider";
import { usePlatform } from "@/lib/store/PlatformProvider";
import styles from "./conta.module.css";

const TIMEZONES = [
  { id: "America/Sao_Paulo", label: "Brasília, GMT-3" },
  { id: "America/Manaus", label: "Manaus, GMT-4" },
  { id: "Europe/Lisbon", label: "Lisboa, GMT+0" },
  { id: "America/New_York", label: "Nova York, GMT-5" },
];

type ThemeChoice = "claro" | "escuro" | "auto";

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
  const { state, hydrated, updateProfile, setTheme, notify } = usePlatform();
  const { signingOut, requestSignOut, setHasUnsavedAccountChanges } =
    useSignOut();

  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [whatsapp, setWhatsapp] = useState(state.profile.commercialWhatsapp);
  const [timezone, setTimezone] = useState(state.profile.timezone);
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>(
    state.profile.theme
  );
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const syncedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hydrated || syncedRef.current) return;
    syncedRef.current = true;
    setName(state.profile.name);
    setEmail(state.profile.email);
    setWhatsapp(state.profile.commercialWhatsapp);
    setTimezone(state.profile.timezone);
    setThemeChoice(state.profile.theme);
  }, [
    hydrated,
    state.profile.name,
    state.profile.email,
    state.profile.commercialWhatsapp,
    state.profile.timezone,
    state.profile.theme,
  ]);

  // Mantém a seleção visual de tema alinhada quando alterado pelo menu mobile
  useEffect(() => {
    if (themeChoice !== "auto" && themeChoice !== state.profile.theme) {
      setThemeChoice(state.profile.theme);
    }
  }, [state.profile.theme, themeChoice]);

  useEffect(() => {
    if (themeChoice !== "auto") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setTheme(mq.matches ? "escuro" : "claro");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [themeChoice, setTheme]);

  const isDirty =
    name.trim() !== state.profile.name.trim() ||
    email.trim() !== state.profile.email.trim() ||
    whatsapp.trim() !== state.profile.commercialWhatsapp.trim() ||
    timezone !== state.profile.timezone;

  useEffect(() => {
    setHasUnsavedAccountChanges(isDirty);
    return () => setHasUnsavedAccountChanges(false);
  }, [isDirty, setHasUnsavedAccountChanges]);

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
    } catch {
      notify("Não foi possível carregar essa imagem.", "warn");
    }
  };

  const handleThemeSelect = (choice: ThemeChoice) => {
    setThemeChoice(choice);
    if (choice === "auto") {
      const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setTheme(dark ? "escuro" : "claro");
      return;
    }
    setTheme(choice);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: { name?: string; email?: string } = {};

    if (!trimmedName) {
      nextErrors.name = "Informe seu nome completo.";
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Digite um e-mail completo.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const tzObj = TIMEZONES.find((t) => t.id === timezone) ?? TIMEZONES[0];
    updateProfile({
      name: trimmedName,
      email: trimmedEmail,
      commercialEmail: trimmedEmail,
      commercialWhatsapp: whatsapp.trim(),
      timezone: tzObj.id,
      timezoneLabel: tzObj.label,
    });
  };

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1>Minha conta</h1>
        </div>
      </header>

      <Abas<"perfil" | "privacidade">
        ariaLabel="Seções da conta"
        value="perfil"
        items={[
          { id: "perfil", label: "Perfil", href: "/conta" },
          {
            id: "privacidade",
            label: "Privacidade e dados",
            href: "/conta/privacidade",
          },
        ]}
      />

      <form onSubmit={handleSave} noValidate className={styles.cfg}>
        <section className={styles.section}>
          <div className={styles.sectionInfo}>
            <h2>Foto</h2>
            <p>PNG, JPG ou WEBP de até 5 MB.</p>
          </div>

          <div className={styles.ft}>
            <span className={styles.avG}>
              {state.profile.avatarUrl ? (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.name}
                  className={styles.avImg}
                />
              ) : (
                state.profile.initials
              )}
            </span>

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

            <div className={styles.ftActions}>
              <Botao
                variant="out"
                onClick={() => fileInputRef.current?.click()}
              >
                Trocar foto
              </Botao>
              {state.profile.avatarUrl && (
                <Botao
                  variant="link"
                  onClick={() => updateProfile({ avatarUrl: null })}
                >
                  Remover foto
                </Botao>
              )}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInfo}>
            <h2>Dados pessoais</h2>
            <p>O nome aparece nas suas propostas.</p>
          </div>

          <div className={styles.fs}>
            <Campo
              id="conta-nome"
              label="Nome completo"
              full
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Seu nome completo"
              erro={errors.name}
              required
            />

            <Campo
              id="conta-email"
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="voce@email.com"
              erro={errors.email}
              required
            />

            <Campo
              id="conta-whatsapp"
              label="WhatsApp"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="(11) 99999-9999"
            />
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInfo}>
            <h2>Preferências</h2>
            <p>Usadas nos horários dos encontros.</p>
          </div>

          <div className={styles.fs}>
            <CampoSelect
              id="fuso"
              label="Fuso horário"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.id} value={tz.id}>
                  {tz.label}
                </option>
              ))}
            </CampoSelect>

            <div className={styles.segField}>
              <span className={styles.segLabel}>Tema</span>
              <div
                className={styles.seg}
                role="group"
                aria-label="Selecionar tema"
              >
                {(
                  [
                    { id: "claro", label: "Claro" },
                    { id: "escuro", label: "Escuro" },
                    { id: "auto", label: "Automático" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.segBtn} ${
                      themeChoice === opt.id ? styles.segBtnOn : ""
                    }`}
                    aria-pressed={themeChoice === opt.id}
                    onClick={() => handleThemeSelect(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className={styles.sv}>
          <Botao
            variant="out"
            disabled={signingOut}
            onClick={requestSignOut}
          >
            <LogOut size={17} strokeWidth={1.75} aria-hidden="true" />
            <span>{signingOut ? "Saindo..." : "Sair da conta"}</span>
          </Botao>

          <Botao type="submit" variant="blk">
            Salvar alterações
          </Botao>
        </div>
      </form>
    </div>
  );
}
