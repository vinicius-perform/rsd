export interface NavSubItem {
  label: string;
  href: string;
  description: string;
  keywords: string[];
}

export interface NavPhase {
  id: "painel" | "trilha" | "agentes" | "vender";
  label: string;
  href: string;
  directHref: string;
  phaseNumber?: number;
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
    id: "trilha",
    label: "Trilha",
    href: "/trilha/inicio",
    directHref: "/trilha/modulos",
    phaseNumber: 1,
    subItems: [
      {
        label: "Início",
        href: "/trilha/inicio",
        description: "Visão geral da rotina de 1h/dia e 8 semanas",
        keywords: ["trilha", "aprender", "inicio", "semanas", "1h"],
      },
      {
        label: "Módulos e Aulas",
        href: "/trilha/modulos",
        description: "Os 3 módulos: Base de IA, 3 Agentes e Primeira Venda",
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
    phaseNumber: 2,
    subItems: [
      {
        label: "Início",
        href: "/agentes/inicio",
        description: "Por que começar com 3 agentes validados e não 25",
        keywords: ["construir", "agentes", "inicio"],
      },
      {
        label: "3 Agentes Validados",
        href: "/agentes",
        description: "Clínicas (LGPD), SDR para anunciantes e Restaurante/Delivery",
        keywords: ["clinicas", "estetica", "lgpd", "sdr", "restaurante", "delivery", "demo", "calculadora"],
      },
      {
        label: "Adaptador Rápido",
        href: "/agentes/estudio",
        description: "Adapte um dos 3 agentes para um negócio real da sua Lista dos 20",
        keywords: ["estudio", "builder", "adaptar", "plano", "prompts"],
      },
    ],
  },
  {
    id: "vender",
    label: "Primeira Venda",
    href: "/vender/inicio",
    directHref: "/vender/lista-20",
    phaseNumber: 3,
    subItems: [
      {
        label: "Início",
        href: "/vender/inicio",
        description: "Fluxo de venda assistida desde a Semana 1",
        keywords: ["vender", "primeira venda", "inicio"],
      },
      {
        label: "Lista dos 20",
        href: "/vender/lista-20",
        description: "20 negócios conhecidos do bairro + 1 conversa de escuta/dia",
        keywords: ["lista", "20", "bairro", "prospeccao", "escuta", "whatsapp", "roteiro"],
      },
      {
        label: "CRM de Vendas",
        href: "/vender/crm",
        description: "Funil em 4 etapas até o primeiro contrato fechado",
        keywords: ["crm", "kanban", "vendas", "oportunidades", "atrasadas"],
      },
      {
        label: "Reuniões & Simulador",
        href: "/vender/reunioes",
        description: "Agenda, treino de objeções e correção de ligação gravada",
        keywords: ["reunioes", "simulador", "objecoes", "call", "gravacao", "coach"],
      },
      {
        label: "Propostas & Contrato",
        href: "/vender/propostas",
        description: "Link público rastreado, cláusula LGPD e repasse WhatsApp",
        keywords: ["propostas", "contrato", "pdf", "link", "preco"],
      },
      {
        label: "Métricas & Cenários",
        href: "/vender/metricas",
        description: "Funil real e simulador honesto de 6 meses",
        keywords: ["metricas", "funil", "simulador", "renda", "cenarios"],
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
    description: "Sua 1 hora de hoje, vídeos de orientação e Termômetro do 1º Contrato",
    keywords: ["painel", "home", "inicio", "hoje", "kickoff", "1h"],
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
    description: "Tire dúvidas de aula, ajuste roteiros e treine objeções sem gastar franquia",
    keywords: ["mentor", "consultor", "ia", "chat", "ajuda", "duvida"],
  },
  {
    label: "Conquistas e Certificado",
    section: "Progresso",
    href: "/conquistas",
    description: "Marcos reais (1º agente, 20 negócios, 1º contrato) e curso livre",
    keywords: ["certificados", "conquistas", "marcos", "diploma", "linkedin"],
  },
  {
    label: "Central de Ajuda",
    section: "Suporte",
    href: "/suporte",
    description: "Guias passo a passo, IA de ajuda, FAQs honestas e chamados",
    keywords: ["ajuda", "suporte", "faq", "guias", "chamado", "lgpd", "whatsapp"],
  },
  {
    label: "Minha Conta & Branding A/B",
    section: "Conta",
    href: "/conta",
    description: "Perfil, fuso horário, visual da proposta e teste A/B de nome da marca",
    keywords: ["conta", "perfil", "fuso", "cores", "marca", "logo", "google agenda"],
  },
  {
    label: "Uso do Plano e Limites",
    section: "Conta",
    href: "/conta/uso",
    description: "Franquias mensais de propostas, reuniões, adaptador e check-ins",
    keywords: ["uso", "plano", "limites", "franquias", "cotas"],
  },
  {
    label: "Privacidade, LGPD e Cookies",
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
  if (pathname.startsWith("/vender")) return "vender";
  return null;
}

export function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  if (pathname === "/inicio") return [{ label: "Painel" }];
  if (pathname === "/trilha/inicio") return [{ label: "Painel", href: "/inicio" }, { label: "Trilha" }];
  if (pathname === "/trilha/modulos") return [{ label: "Trilha", href: "/trilha/inicio" }, { label: "Módulos e Aulas" }];
  if (pathname.startsWith("/trilha/modulos/")) return [{ label: "Módulos", href: "/trilha/modulos" }, { label: "Sala de Aula" }];
  if (pathname === "/trilha/encontros") return [{ label: "Trilha", href: "/trilha/inicio" }, { label: "Encontros ao vivo" }];

  if (pathname === "/agentes/inicio") return [{ label: "Painel", href: "/inicio" }, { label: "Agentes" }];
  if (pathname === "/agentes") return [{ label: "Agentes", href: "/agentes/inicio" }, { label: "3 Agentes Validados" }];
  if (pathname === "/agentes/estudio") return [{ label: "Agentes", href: "/agentes" }, { label: "Adaptador Rápido" }];
  if (pathname.endsWith("/implementar")) return [{ label: "Agentes", href: "/agentes" }, { label: "Implementar & Aprovar" }];
  if (pathname.startsWith("/agentes/")) return [{ label: "Agentes", href: "/agentes" }, { label: "Detalhes & Demo" }];

  if (pathname === "/vender/inicio") return [{ label: "Painel", href: "/inicio" }, { label: "Primeira Venda" }];
  if (pathname === "/vender/lista-20") return [{ label: "Primeira Venda", href: "/vender/inicio" }, { label: "Lista dos 20" }];
  if (pathname === "/vender/crm") return [{ label: "Primeira Venda", href: "/vender/inicio" }, { label: "CRM de Vendas" }];
  if (pathname.startsWith("/vender/crm/")) return [{ label: "CRM de Vendas", href: "/vender/crm" }, { label: "Ficha da Oportunidade" }];
  if (pathname === "/vender/reunioes") return [{ label: "Primeira Venda", href: "/vender/inicio" }, { label: "Reuniões & Simulador" }];
  if (pathname === "/vender/propostas") return [{ label: "Primeira Venda", href: "/vender/inicio" }, { label: "Propostas & Contrato" }];
  if (pathname.startsWith("/vender/propostas/")) return [{ label: "Propostas", href: "/vender/propostas" }, { label: "Acompanhamento" }];
  if (pathname === "/vender/metricas") return [{ label: "Primeira Venda", href: "/vender/inicio" }, { label: "Métricas & Cenários" }];

  if (pathname === "/mentor") return [{ label: "Painel", href: "/inicio" }, { label: "Mentor IA" }];
  if (pathname === "/conquistas") return [{ label: "Painel", href: "/inicio" }, { label: "Conquistas" }];
  if (pathname === "/suporte") return [{ label: "Painel", href: "/inicio" }, { label: "Central de Ajuda" }];
  if (pathname === "/conta") return [{ label: "Painel", href: "/inicio" }, { label: "Minha Conta" }];
  if (pathname === "/conta/uso") return [{ label: "Minha Conta", href: "/conta" }, { label: "Uso do Plano" }];
  if (pathname === "/conta/privacidade") return [{ label: "Minha Conta", href: "/conta" }, { label: "Privacidade e LGPD" }];

  return [{ label: "Painel", href: "/inicio" }];
}
