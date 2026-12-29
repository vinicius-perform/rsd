"use client";

import { AGENT_TEMPLATES } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { PhaseHub } from "@/components/ui/PhaseHub";

export default function AgentesInicioPage() {
  const { state } = usePlatform();

  return (
    <PhaseHub
      phaseLabel="Fase 2 · Poucos agentes, muito testados"
      firstName={state.profile.firstName}
      phaseName="Agentes"
      lead="Em vez de 25 templates genéricos que viram commodity, aqui você domina 3 agentes com prova real, demonstração interativa, calculadora transparente de custos e aprovação pré-entrega."
      sections={[
        {
          id: "catalogo-3",
          chipLabel: "3 Agentes Validados",
          title: "Clínicas (LGPD), SDR para Anunciantes e Delivery",
          description:
            "Cada agente vem com caso real, simulador de conversa no WhatsApp para mostrar ao empresário, calculadora de custos pós-outubro/2026 e cláusulas de contrato.",
          statLabel: `${AGENT_TEMPLATES.length} agentes validados`,
          previewSummary:
            "O agente de Gestão de Tráfego fica para etapa avançada para não expor iniciantes a riscos com verba de anúncios.",
          ctaLabel: "Ver os 3 Agentes",
          href: "/agentes",
        },
        {
          id: "adaptador",
          chipLabel: "Adaptador Rápido",
          title: "Estúdio de Adaptação para um Cliente Real",
          description:
            "Escolha um negócio da sua Lista dos 20, selecione o agente ideal e gere plano passo a passo, lista de pendências do cliente e prompts prontos.",
          statLabel: `${state.studioProjects.length} planos criados`,
          previewSummary:
            "Cada plano gerado já calcula a estimativa de mensagens no WhatsApp e conecta direto ao gerador de Proposta + Contrato.",
          ctaLabel: "Abrir Adaptador",
          href: "/agentes/estudio",
        },
      ]}
      closingTitle="Já escolheu seu primeiro agente de foco?"
      closingText="Leve a demonstração no celular para começar suas conversas de escuta no bairro na Fase 3."
      closingCtaLabel="Ir para Lista dos 20"
      closingHref="/vender/lista-20"
    />
  );
}
