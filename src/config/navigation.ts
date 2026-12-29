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
    id: "caixa-rapido",
    label: "Caixa Rápido",
    href: "/caixa-rapido",
    directHref: "/caixa-rapido",
    phaseNumber: 3,
    subItems: [
      {
        label: "Início",
        href: "/caixa-rapido",
        description: "Visão geral e todas as 6 aulas da trilha Caixa Rápido",
        keywords: ["caixa rapido", "inicio", "aulas", "visao geral"],
      },
      {
        label: "0 · Produto e oferta",
        href: "/caixa-rapido/aula/cr-0",
        description: "Fábrica de receita, Operação com IA, Modelo de gestão",
        keywords: ["produto", "oferta", "fabrica de receita", "operacao com ia", "gestao", "aula 0"],
      },
      {
        label: "1 · Como funciona a IA",
        href: "/caixa-rapido/aula/cr-1",
        description: "Como funciona a inteligência artificial (Kayo)",
        keywords: ["inteligencia artificial", "kayo", "como funciona", "ia", "aula 1"],
      },
      {
        label: "2 · Contexto da IA",
        href: "/caixa-rapido/aula/cr-2",
        description: "Como estruturar o contexto certo para a IA operar com precisão",
        keywords: ["contexto", "ia", "prompt", "aula 2"],
      },
      {
        label: "3 · Tráfego com IA",
        href: "/caixa-rapido/aula/cr-3",
        description: "Como subir campanhas com IA e como achar os criativos campeões",
        keywords: ["trafego", "campanhas", "criativos", "campeoes", "anuncios", "aula 3"],
      },
      {
        label: "4 · Atendimento com IA",
        href: "/caixa-rapido/aula/cr-4",
        description: "Coloca a IA para fazer o atendimento dos leads e vender",
        keywords: ["atendimento", "leads", "vender", "vendas", "whatsapp", "aula 4"],
      },
      {
        label: "5 · Produto",
        href: "/caixa-rapido/aula/cr-5",
        description: "O que é o produto, margem, como calcular o lucro",
        keywords: ["produto", "margem", "lucro", "calculo", "precificacao", "aula 5"],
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
  if (pathname.startsWith("/caixa-rapido")) return "caixa-rapido";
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

  if (pathname === "/caixa-rapido") return [{ label: "Painel", href: "/inicio" }, { label: "Caixa Rápido" }];
  if (pathname.startsWith("/caixa-rapido/aula/")) {
    const caixaPhase = NAV_PHASES.find((p) => p.id === "caixa-rapido");
    const match = caixaPhase?.subItems.find((s) => s.href === pathname);
    return [
      { label: "Caixa Rápido", href: "/caixa-rapido" },
      { label: match ? match.label : "Aula" },
    ];
  }

  if (pathname === "/mentor") return [{ label: "Painel", href: "/inicio" }, { label: "Mentor IA" }];
  if (pathname === "/conquistas") return [{ label: "Painel", href: "/inicio" }, { label: "Conquistas" }];
  if (pathname === "/suporte") return [{ label: "Painel", href: "/inicio" }, { label: "Central de Ajuda" }];
  if (pathname === "/conta") return [{ label: "Painel", href: "/inicio" }, { label: "Minha Conta" }];
  if (pathname === "/conta/uso") return [{ label: "Minha Conta", href: "/conta" }, { label: "Uso do Plano" }];
  if (pathname === "/conta/privacidade") return [{ label: "Minha Conta", href: "/conta" }, { label: "Privacidade e LGPD" }];

  return [{ label: "Painel", href: "/inicio" }];
}
