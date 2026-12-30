export interface NavSubItem {
  label: string;
  href: string;
  description: string;
  keywords: string[];
}

export interface NavPhase {
  id: "painel" | "trilha" | "agentes" | "caixa-rapido";
  label: string;
  href: string;
  directHref: string;
  subItems: NavSubItem[];
}

export const NAV_PHASES: NavPhase[] = [
  {
    id: "painel",
    label: "Painel",
    href: "/inicio",
    directHref: "/inicio",
    subItems: [],
  },
  {
    id: "caixa-rapido",
    label: "Caixa Rápido",
    href: "/caixa-rapido/aula/cr-0",
    directHref: "/caixa-rapido",
    subItems: [
      {
        label: "1 · Comece aqui",
        href: "/caixa-rapido/aula/cr-0",
        description: "Orientação inicial e visão geral das aulas do Caixa Rápido",
        keywords: ["caixa rapido", "comece aqui", "inicio", "aula 1"],
      },
      {
        label: "2 · Produto e oferta",
        href: "/caixa-rapido/aula/cr-1",
        description: "Fábrica de receita, Operação com IA e Modelo de gestão",
        keywords: ["produto", "oferta", "fabrica de receita", "operacao com ia", "gestao", "aula 2"],
      },
      {
        label: "3 · Como funciona a IA",
        href: "/caixa-rapido/aula/cr-2",
        description: "Como funciona a inteligência artificial",
        keywords: ["inteligencia artificial", "como funciona", "ia", "aula 3"],
      },
      {
        label: "4 · Contexto da IA",
        href: "/caixa-rapido/aula/cr-3",
        description: "Como estruturar o contexto certo para a IA operar com precisão",
        keywords: ["contexto", "ia", "prompt", "aula 4"],
      },
      {
        label: "5 · Tráfego com IA",
        href: "/caixa-rapido/aula/cr-4",
        description: "Como subir campanhas com IA e achar os criativos campeões",
        keywords: ["trafego", "campanhas", "criativos", "campeoes", "anuncios", "aula 5"],
      },
      {
        label: "6 · Atendimento com IA",
        href: "/caixa-rapido/aula/cr-5",
        description: "Coloque a IA para atender leads e conduzir conversas",
        keywords: ["atendimento", "leads", "vender", "vendas", "whatsapp", "aula 6"],
      },
      {
        label: "7 · Produto",
        href: "/caixa-rapido/aula/cr-6",
        description: "O que é o produto, margem e como calcular o lucro",
        keywords: ["produto", "margem", "lucro", "calculo", "precificacao", "aula 7"],
      },
    ],
  },
  {
    id: "trilha",
    label: "Trilha",
    href: "/trilha/inicio",
    directHref: "/trilha/modulos",
    subItems: [
      {
        label: "Início da Trilha",
        href: "/trilha/inicio",
        description: "Visão geral dos módulos e da rotina de 1 hora por dia",
        keywords: ["trilha", "aprender", "inicio", "semanas", "1h"],
      },
      {
        label: "Módulos e Aulas",
        href: "/trilha/modulos",
        description: "Os 3 módulos: Base de IA, Implementação dos 3 Agentes e Primeira Venda",
        keywords: ["modulos", "aulas", "curso", "formacao", "base", "vendas"],
      },
      {
        label: "Encontros ao vivo",
        href: "/trilha/encontros",
        description: "Calendário semanal, check-ins e gravações da turma",
        keywords: ["mentorias", "encontros", "ao vivo", "gravacoes", "plantao"],
      },
    ],
  },
  {
    id: "agentes",
    label: "Agentes",
    href: "/agentes/inicio",
    directHref: "/agentes",
    subItems: [
      {
        label: "Agentes",
        href: "/agentes/inicio",
        description: "Escolha um agente pronto, teste a conversa e adapte para o cliente",
        keywords: ["construir", "agentes", "inicio"],
      },
      {
        label: "3 Agentes Prontos",
        href: "/agentes",
        description: "Clínicas e estética, SDR para anunciantes e Restaurante e delivery",
        keywords: ["clinicas", "estetica", "lgpd", "sdr", "restaurante", "delivery", "demo", "calculadora"],
      },
      {
        label: "Adaptador",
        href: "/agentes/estudio",
        description: "Adapte um agente pronto para o negócio de um cliente",
        keywords: ["estudio", "builder", "adaptar", "plano", "prompts"],
      },
    ],
  },
];

export interface SearchableRoute {
  label: string;
  section: string;
  href: string;
  description: string;
  keywords: string[];
}

export const ALL_SEARCHABLE_ROUTES: SearchableRoute[] = [
  {
    label: "Painel",
    section: "Início",
    href: "/inicio",
    description: "Próxima aula, seu caminho, vídeos de orientação e encontros",
    keywords: ["painel", "home", "inicio", "boas-vindas"],
  },
  {
    label: "Todas as aulas do Caixa Rápido",
    section: "Caixa Rápido",
    href: "/caixa-rapido",
    description: "Lista completa das 7 aulas com filtros e busca",
    keywords: ["caixa rapido", "lista", "aulas"],
  },
  ...NAV_PHASES.flatMap((phase) =>
    phase.subItems.map((sub) => ({
      label: sub.label,
      section: phase.label,
      href: sub.href,
      description: sub.description,
      keywords: sub.keywords,
    }))
  ),
  {
    label: "Mentor IA",
    section: "Assistente",
    href: "/mentor",
    description: "Tire dúvidas de aula, ajuste roteiros e treine objeções",
    keywords: ["mentor", "consultor", "ia", "chat", "ajuda", "duvida"],
  },
  {
    label: "Central de Ajuda",
    section: "Ajuda",
    href: "/suporte",
    description: "Guias passo a passo, perguntas frequentes e chamados",
    keywords: ["ajuda", "suporte", "faq", "guias", "chamado", "lgpd", "whatsapp"],
  },
  {
    label: "Minha conta",
    section: "Conta",
    href: "/conta",
    description: "Foto, dados pessoais, fuso horário e tema",
    keywords: ["conta", "perfil", "foto", "avatar", "fuso", "tema", "dados"],
  },
  {
    label: "Privacidade e dados",
    section: "Conta",
    href: "/conta/privacidade",
    description: "Políticas, proteção de dados de saúde (LGPD) e preferências de cookies",
    keywords: ["privacidade", "termos", "cookies", "lgpd", "contrato"],
  },
];

export function getActivePhaseId(pathname: string): NavPhase["id"] | null {
  if (pathname === "/inicio") return "painel";
  if (pathname.startsWith("/trilha")) return "trilha";
  if (pathname.startsWith("/agentes")) return "agentes";
  if (pathname.startsWith("/caixa-rapido")) return "caixa-rapido";
  return null;
}
