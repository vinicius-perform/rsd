"use client";

import Link from "next/link";
import { useState } from "react";
import { Globe, Palette, RotateCcw, Save, Sparkles, X } from "lucide-react";
import { BRAND_PRESETS, type BrandPresetId } from "@/config/brand";
import { usePlatform } from "@/lib/store/PlatformProvider";

const TIMEZONES = [
  { id: "America/Sao_Paulo", label: "Brasília · GMT−3" },
  { id: "America/Manaus", label: "Manaus · GMT−4" },
  { id: "Europe/Lisbon", label: "Lisboa · GMT+0" },
  { id: "America/New_York", label: "Nova York · GMT−5" },
];

export default function ContaPage() {
  const { state, brand, updateProfile, setBrandPreset, resetDemoData } =
    usePlatform();
  const [name, setName] = useState(state.profile.name);
  const [companyName, setCompanyName] = useState(state.profile.companyName);
  const [signerName, setSignerName] = useState(state.profile.signerName);
  const [commercialEmail, setCommercialEmail] = useState(
    state.profile.commercialEmail
  );
  const [commercialWhatsapp, setCommercialWhatsapp] = useState(
    state.profile.commercialWhatsapp
  );
  const [primary, setPrimary] = useState(state.profile.proposalPrimaryColor);
  const [secondary, setSecondary] = useState(
    state.profile.proposalSecondaryColor
  );
  const [accent, setAccent] = useState(state.profile.proposalAccentColor);
  const [tzOpen, setTzOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      companyName,
      signerName,
      commercialEmail,
      commercialWhatsapp,
      proposalPrimaryColor: primary,
      proposalSecondaryColor: secondary,
      proposalAccentColor: accent,
    });
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700 }}>
            Minha Conta & Branding
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)" }}>
            Personalize seu perfil, fuso, identidade das propostas e teste A/B de
            nome da marca.
          </p>
        </div>

        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/conta" className="rsd-btn rsd-btn-primary rsd-btn-sm">Perfil</Link>
          <Link href="/conta/uso" className="rsd-btn rsd-btn-outline rsd-btn-sm">Uso do plano</Link>
          <Link href="/conta/privacidade" className="rsd-btn rsd-btn-outline rsd-btn-sm">Privacidade & LGPD</Link>
        </nav>
      </header>

      {/* Seletor de Marca A/B (direto do estudo de mercado!) */}
      <section className="rsd-card-nevoa" style={{ padding: 20, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Sparkles size={17} color="var(--rsd-marca)" />
          <strong>Teste A/B de Nome da Marca (Configurável ao vivo)</strong>
        </div>
        <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
          Conforme o estudo de mercado, alterne instantaneamente entre o nome
          original e um nome neutro para avaliar percepção de alunos, pais e
          empresários:
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
          {(Object.keys(BRAND_PRESETS) as BrandPresetId[]).map((id) => {
            const preset = BRAND_PRESETS[id];
            const active = state.profile.brandPreset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setBrandPreset(id)}
                style={{
                  textAlign: "left",
                  padding: 14,
                  borderRadius: 16,
                  background: "var(--rsd-superficie)",
                  border: `2px solid ${active ? "var(--rsd-marca)" : "var(--rsd-linha)"}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{preset.name}</strong>
                  {active && <span className="rsd-badge rsd-badge-brand">Ativa</span>}
                </div>
                <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
                  {preset.complianceNote}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(280px, 0.8fr)", gap: 18, alignItems: "start" }}>
        <form onSubmit={handleSave} className="rsd-card" style={{ padding: 22, display: "grid", gap: 16 }}>
          <h2 style={{ fontSize: "1.06rem", fontWeight: 700 }}>Você & Fuso horário</h2>

          <div style={{ display: "grid", gap: 10 }}>
            <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}>
              Nome completo
              <input
                type="text"
                className="rsd-input"
                style={{ marginTop: 5 }}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <div
              id="fuso"
              style={{
                padding: "12px 14px",
                borderRadius: 14,
                background: "var(--rsd-canvas)",
                border: "1px solid var(--rsd-linha)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-3)" }}>
                  Fuso horário
                </div>
                <strong style={{ fontSize: "var(--rsd-fs-meta)" }}>
                  <Globe size={13} style={{ display: "inline", marginRight: 5 }} />
                  {state.profile.timezoneLabel}
                </strong>
              </div>
              <button
                type="button"
                className="rsd-btn rsd-btn-outline rsd-btn-sm"
                onClick={() => setTzOpen(true)}
              >
                Alterar fuso
              </button>
            </div>
          </div>

          <h2 style={{ fontSize: "1.06rem", fontWeight: 700, paddingTop: 8, borderTop: "1px solid var(--rsd-linha)", display: "inline-flex", alignItems: "center", gap: 7 }}>
            <Palette size={17} color="var(--rsd-marca)" />
            Sua empresa (White-label nas Propostas)
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}>
              Nome comercial
              <input
                type="text"
                className="rsd-input"
                style={{ marginTop: 5 }}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </label>
            <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}>
              Quem assina
              <input
                type="text"
                className="rsd-input"
                style={{ marginTop: 5 }}
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
              />
            </label>
            <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}>
              E-mail comercial
              <input
                type="email"
                className="rsd-input"
                style={{ marginTop: 5 }}
                value={commercialEmail}
                onChange={(e) => setCommercialEmail(e.target.value)}
              />
            </label>
            <label style={{ fontSize: "var(--rsd-fs-meta)", fontWeight: 600 }}>
              WhatsApp comercial
              <input
                type="text"
                className="rsd-input"
                style={{ marginTop: 5 }}
                value={commercialWhatsapp}
                onChange={(e) => setCommercialWhatsapp(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <label style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 600 }}>
              Cor principal
              <input
                type="color"
                value={primary}
                onChange={(e) => setPrimary(e.target.value)}
                style={{ display: "block", width: "100%", height: 40, borderRadius: 10, border: "1px solid var(--rsd-linha)", marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 600 }}>
              Cor de apoio
              <input
                type="color"
                value={secondary}
                onChange={(e) => setSecondary(e.target.value)}
                style={{ display: "block", width: "100%", height: 40, borderRadius: 10, border: "1px solid var(--rsd-linha)", marginTop: 4 }}
              />
            </label>
            <label style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 600 }}>
              Destaque suave
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                style={{ display: "block", width: "100%", height: 40, borderRadius: 10, border: "1px solid var(--rsd-linha)", marginTop: 4 }}
              />
            </label>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <button type="submit" className="rsd-btn rsd-btn-brand">
              <Save size={15} />
              Salvar alterações
            </button>
            <button
              type="button"
              className="rsd-btn rsd-btn-ghost rsd-btn-sm"
              onClick={resetDemoData}
            >
              <RotateCcw size={14} />
              Restaurar dados demo
            </button>
          </div>
        </form>

        {/* Prévia ao vivo "Como o cliente vê" */}
        <aside className="rsd-card" style={{ padding: 20, display: "grid", gap: 14 }}>
          <div style={{ fontSize: "var(--rsd-fs-micro)", fontWeight: 700, color: "var(--rsd-tinta-3)" }}>
            PRÉVIA AO VIVO · COMO O CLIENTE VÊ SUA PROPOSTA
          </div>
          <div
            style={{
              padding: 18,
              borderRadius: 18,
              border: "1px solid var(--rsd-linha)",
              borderTop: `5px solid ${primary}`,
              background: "var(--rsd-canvas)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "3px 10px",
                borderRadius: 999,
                background: accent,
                color: secondary,
                fontSize: "0.7rem",
                fontWeight: 700,
              }}
            >
              Proposta Comercial
            </span>
            <h3 style={{ fontSize: "1.08rem", marginTop: 10, color: "var(--rsd-tinta)" }}>
              {companyName || brand.name}
            </h3>
            <p style={{ fontSize: "var(--rsd-fs-micro)", color: "var(--rsd-tinta-2)", marginTop: 4 }}>
              Assinado por {signerName || name}
            </p>
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--rsd-linha)", fontSize: "0.72rem", color: "var(--rsd-tinta-3)" }}>
              {commercialWhatsapp} · {commercialEmail}
            </div>
          </div>
        </aside>
      </div>

      {tzOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "var(--rsd-scrim)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setTzOpen(false);
          }}
        >
          <div className="rsd-card" style={{ width: "min(400px, 100%)", padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <strong>Escolher fuso horário</strong>
              <button type="button" onClick={() => setTzOpen(false)}>
                <X size={19} />
              </button>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {TIMEZONES.map((tz) => (
                <button
                  key={tz.id}
                  type="button"
                  className="rsd-btn rsd-btn-outline"
                  style={{ justifyContent: "space-between" }}
                  onClick={() => {
                    updateProfile({ timezone: tz.id, timezoneLabel: tz.label });
                    setTzOpen(false);
                  }}
                >
                  <span>{tz.label}</span>
                  {state.profile.timezone === tz.id && (
                    <span className="rsd-badge rsd-badge-brand">Atual</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
