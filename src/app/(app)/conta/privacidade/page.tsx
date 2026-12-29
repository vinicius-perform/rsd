"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { usePlatform } from "@/lib/store/PlatformProvider";

export default function ContaPrivacidadePage() {
  const { state, setCookieConsent } = usePlatform();

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: "var(--rsd-fs-destaque)", fontWeight: 700 }}>
            Privacidade, LGPD e Termos
          </h1>
          <p style={{ fontSize: "var(--rsd-fs-apoio)", color: "var(--rsd-tinta-2)" }}>
            Transparência legal, proteção de dados sensíveis e controle de cookies.
          </p>
        </div>
        <nav style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/conta" className="rsd-btn rsd-btn-outline rsd-btn-sm">Perfil</Link>
          <Link href="/conta/uso" className="rsd-btn rsd-btn-outline rsd-btn-sm">Uso do plano</Link>
          <Link href="/conta/privacidade" className="rsd-btn rsd-btn-primary rsd-btn-sm">Privacidade & LGPD</Link>
        </nav>
      </header>

      <section className="rsd-card" style={{ padding: 22, display: "grid", gap: 14 }}>
        <h2 style={{ fontSize: "1.06rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 7 }}>
          <ShieldCheck size={18} color="var(--rsd-marca)" />
          Compromissos de Conformidade & LGPD
        </h2>
        <div style={{ display: "grid", gap: 10, fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)" }}>
          <p>
            <strong>1. Curso livre, sem promessa de ganho garantido:</strong> Esta
            plataforma oferece formação prática, agentes de referência e apoio de
            execução. Não constitui graduação credenciada pelo MEC e não promete
            rendimento financeiro fixo.
          </p>
          <p>
            <strong>2. Dados sensíveis de saúde (Clínicas & Estética):</strong>{" "}
            Conforme a LGPD (Lei nº 13.709/2018), dados de saúde são sensíveis.
            O agente de clínicas deve ser configurado apenas para atendimento
            administrativo e agendamento, sem orientação médica nem coleta de
            prontuários.
          </p>
          <p>
            <strong>3. Gravações de reuniões:</strong> Qualquer gravação enviada
            para correção comercial exige consentimento prévio e explícito do
            empresário.
          </p>
          <p>
            <strong>4. Custos de terceiros (WhatsApp pós-out/2026):</strong>{" "}
            Custos de ferramentas externas, modelos de IA e excedente acima de
            1.000 mensagens grátis/mês no WhatsApp devem ser informados com
            clareza antes da contratação.
          </p>
        </div>
      </section>

      <section className="rsd-card" style={{ padding: 22, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
        <div>
          <strong>Cookies neste navegador</strong>
          <p style={{ fontSize: "var(--rsd-fs-meta)", color: "var(--rsd-tinta-2)", marginTop: 2 }}>
            Preferência atual:{" "}
            <strong>
              {state.profile.cookieConsent === "all"
                ? "Todos os cookies aceitos"
                : state.profile.cookieConsent === "necessary"
                  ? "Somente cookies essenciais"
                  : "Ainda não escolhido"}
            </strong>
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="rsd-btn rsd-btn-outline rsd-btn-sm"
            onClick={() => setCookieConsent("necessary")}
          >
            Usar só os necessários
          </button>
          <button
            type="button"
            className="rsd-btn rsd-btn-brand rsd-btn-sm"
            onClick={() => setCookieConsent("all")}
          >
            Aceitar cookies
          </button>
        </div>
      </section>
    </div>
  );
}
