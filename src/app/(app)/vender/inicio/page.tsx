"use client";

import { usePlatform } from "@/lib/store/PlatformProvider";
import { PhaseHub } from "@/components/ui/PhaseHub";

export default function VenderInicioPage() {
  const { state } = usePlatform();
  const activeDeals = state.deals.filter((d) => !d.closedStatus);
  const sentProps = state.proposals.filter(
    (p) => p.status === "enviada" || p.status === "aceita"
  );

  return (
    <PhaseHub
      phaseLabel="Fase 3 · Venda assistida desde a Semana 1"
      firstName={state.profile.firstName}
      phaseName="Primeira Venda"
      lead="A venda não fica para o final: você começa no bairro ouvindo 1 negócio por dia, pratica objeções no simulador e acompanha tudo até assinar o primeiro contrato."
      sections={[
        {
          id: "lista-20",
          chipLabel: "Lista dos 20",
          title: "Lista dos 20 Negócios do Bairro (Semana 1)",
          description:
            "Mapeie 20 negócios conhecidos perto de você e faça 1 conversa curta por dia só para ouvir dores de atendimento no WhatsApp.",
          statLabel: `${state.businesses.length}/20 negócios mapeados`,
          previewSummary:
            "Roteiros curtos personalizados e envio em 1 clique para o CRM sem parecer telemarketing.",
          ctaLabel: "Abrir Lista dos 20",
          href: "/vender/lista-20",
        },
        {
          id: "crm",
          chipLabel: "CRM de Vendas",
          title: "Funil em 4 etapas até o primeiro sim",
          description:
            "Organize cada conversa da escuta até o contrato fechado, com alertas de atraso e próximo passo claro.",
          statLabel: `${activeDeals.length} oportunidades abertas`,
          previewSummary:
            "Quadro Kanban no desktop que vira abas numeradas no celular, com ficha completa por negócio.",
          ctaLabel: "Abrir CRM",
          href: "/vender/crm",
        },
        {
          id: "reunioes",
          chipLabel: "Reuniões & Simulador",
          title: "Simulador de objeções + Correção de ligações",
          description:
            "Treine antes de falar com o empresário ('já uso ChatGPT', 'tem app de R$ 99') e envie gravações com autorização do cliente.",
          statLabel: `${state.meetings.length} reuniões registradas`,
          previewSummary:
            "Roteiro de reunião de 15 minutos pensado para quem nunca conduziu uma venda.",
          ctaLabel: "Abrir Reuniões",
          href: "/vender/reunioes",
        },
        {
          id: "propostas",
          chipLabel: "Propostas & Contrato",
          title: "Proposta rastreada + Cláusulas LGPD e WhatsApp",
          description:
            "Envie link público sem login, veja quando o cliente abriu e por quanto tempo leu, com contrato transparente já incluso.",
          statLabel: `${sentProps.length} propostas enviadas`,
          previewSummary:
            "Identidade visual personalizada com seu nome e cores definidas em Minha Conta.",
          ctaLabel: "Abrir Propostas",
          href: "/vender/propostas",
        },
        {
          id: "metricas",
          chipLabel: "Métricas & Cenários",
          title: "Funil real + Simulador honesto de 6 meses",
          description:
            "Veja onde agir agora e simule cenários conservador, intermediário e otimista já descontando custos operacionais.",
          statLabel: "Transparência total",
          previewSummary:
            "Sem gráficos enfeitados: apenas os números que dizem qual é sua próxima ação.",
          ctaLabel: "Ver Métricas",
          href: "/vender/metricas",
        },
      ]}
      closingTitle="Qual negócio você vai ouvir hoje?"
      closingText="15 minutos bastam para enviar uma mensagem simples de escuta para alguém que você já conhece no bairro."
      closingCtaLabel="Ir para Lista dos 20"
      closingHref="/vender/lista-20"
    />
  );
}
