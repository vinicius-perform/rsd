"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BRAND_PRESETS,
  type BrandPreset,
  type BrandPresetId,
} from "@/config/brand";
import { AGENT_TEMPLATES, INITIAL_PLATFORM_STATE } from "@/lib/data/seed";
import type {
  AgentSlug,
  BusinessStatus,
  CrmDeal,
  DealActivity,
  DealStage,
  LocalBusiness,
  Meeting,
  MentorConversation,
  PlatformState,
  Proposal,
  ProposalStatus,
  StudioProject,
  ThemeMode,
  UserProfile,
} from "@/lib/data/types";
import { startSmartTransition } from "@/lib/viewTransition";

const STORAGE_KEY = "rsd_platform_state_v1";
const STORAGE_DEBOUNCE_MS = 200;

interface ToastItem {
  id: string;
  message: string;
  tone: "brand" | "warn" | "neutral";
}

interface PlatformContextValue {
  state: PlatformState;
  brand: BrandPreset;
  hydrated: boolean;
  notify: (message: string, tone?: ToastItem["tone"]) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setBrandPreset: (preset: BrandPresetId) => void;
  setCookieConsent: (choice: "necessary" | "all") => void;
  toggleSidebar: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;

  // Painel 1h/dia
  toggleDailyTask: (id: string) => void;

  // Trilha & Mentorias
  toggleLessonCompleted: (lessonId: string) => void;
  toggleLessonSaved: (lessonId: string) => void;
  toggleMentorshipCheckin: (sessionId: string) => void;

  // Agentes & Estúdio
  toggleAgentStep: (agentSlug: string, stepId: string) => void;
  createStudioProject: (input: {
    agentSlug: AgentSlug;
    clientName: string;
    businessId?: string;
    stack: StudioProject["stack"];
    monthlyMessagesEst: number;
    painDescription: string;
  }) => StudioProject;
  toggleStudioPending: (projectId: string, pendingId: string) => void;
  toggleStudioPrompt: (projectId: string, promptId: string) => void;

  // Lista dos 20 negócios
  addBusiness: (input: {
    name: string;
    category: LocalBusiness["category"];
    neighborhood: string;
    contactName: string;
    whatsapp: string;
    instagram?: string;
    recommendedAgentSlug: AgentSlug;
    painNotes: string;
  }) => LocalBusiness;
  updateBusinessStatus: (id: string, status: BusinessStatus) => void;
  logListeningConversation: (id: string, notes?: string) => void;
  promoteBusinessToCrm: (id: string) => CrmDeal | null;

  // CRM
  addDeal: (input: {
    companyName: string;
    contactName: string;
    contactWhatsapp?: string;
    contactEmail?: string;
    agentSlug: AgentSlug;
    projectTitle: string;
    setupValue: number;
    monthlyValue: number;
  }) => CrmDeal;
  moveDealStage: (dealId: string, stage: DealStage) => void;
  closeDealStatus: (
    dealId: string,
    status: "perdida" | "arquivada" | "desclassificada",
    reason?: string
  ) => void;
  addDealActivity: (
    dealId: string,
    kind: DealActivity["kind"],
    content: string
  ) => void;
  toggleDealActivityDone: (dealId: string, activityId: string) => void;
  updateDealNextAction: (dealId: string, title: string, due: string) => void;

  // Reuniões
  addMeeting: (input: {
    companyName: string;
    contactName: string;
    dealId?: string;
    title: string;
    kind: Meeting["kind"];
    dateLabel: string;
    timeLabel: string;
    durationMin: number;
    clientRecordingConsent: boolean;
    status?: Meeting["status"];
    aiScore?: number;
    summary?: string;
  }) => Meeting;

  // Propostas
  createProposal: (input: {
    dealId?: string;
    companyName: string;
    contactName: string;
    agentSlug: AgentSlug;
    setupValue: number;
    monthlyValue: number;
    estimatedWhatsappCost: number;
    includesLgpdClause: boolean;
    includesWhatsappClause: boolean;
  }) => Proposal;
  updateProposalStatus: (id: string, status: ProposalStatus) => void;
  toggleProposalLinkActive: (id: string) => void;
  syncProposalViews: (token: string) => Promise<void>;

  // Mentor IA
  addMentorConversation: (title: string, contextRef?: string) => MentorConversation;
  appendMentorMessage: (
    conversationId: string,
    role: "user" | "assistant",
    content: string
  ) => void;
  toggleSaveMentorConversation: (conversationId: string) => void;
  resetDemoData: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);
const PlatformToastsContext = createContext<ToastItem[]>([]);
const PlatformNotifyContext = createContext<
  (message: string, tone?: ToastItem["tone"]) => void
>(() => {});

function nowShortTime(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function nowShortDate(): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(INITIAL_PLATFORM_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const dirtyPersistRef = useRef(false);
  const persistTimerRef = useRef<number | null>(null);

  const flushPersist = useCallback(() => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    if (!dirtyPersistRef.current) return;
    dirtyPersistRef.current = false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current));
    } catch {
      // ignora quota cheia
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PlatformState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          profile: {
            ...prev.profile,
            ...(parsed.profile ?? {}),
          },
          quotas: {
            ...prev.quotas,
            ...(parsed.quotas ?? {}),
          },
        }));
      }
    } catch {
      // ignora erro de parse
    } finally {
      setHydrated(true);
    }
  }, []);

  // Agrupa gravações rápidas no localStorage e garante flush imediato ao sair/recarregar
  useEffect(() => {
    if (!hydrated) return;
    dirtyPersistRef.current = true;
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
    }
    persistTimerRef.current = window.setTimeout(flushPersist, STORAGE_DEBOUNCE_MS);
  }, [state, hydrated, flushPersist]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushPersist();
    };
    window.addEventListener("pagehide", flushPersist);
    window.addEventListener("beforeunload", flushPersist);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      flushPersist();
      window.removeEventListener("pagehide", flushPersist);
      window.removeEventListener("beforeunload", flushPersist);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [flushPersist]);

  useEffect(() => {
    document.documentElement.setAttribute("data-tema", state.profile.theme);
  }, [state.profile.theme]);

  const notify = useCallback(
    (message: string, tone: ToastItem["tone"] = "brand") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    startSmartTransition(() => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, theme },
      }));
    }, "tema");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(stateRef.current.profile.theme === "claro" ? "escuro" : "claro");
  }, [setTheme]);

  const setBrandPreset = useCallback(
    (brandPreset: BrandPresetId) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, brandPreset },
      }));
      notify(`Marca ativa alterada para ${BRAND_PRESETS[brandPreset].name}`);
    },
    [notify]
  );

  const setCookieConsent = useCallback(
    (choice: "necessary" | "all") => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, cookieConsent: choice },
      }));
      notify(
        choice === "all"
          ? "Preferências de cookies salvas."
          : "Apenas cookies essenciais ativos.",
        "neutral"
      );
    },
    [notify]
  );

  const toggleSidebar = useCallback(() => {
    setState((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextName = patch.name ?? prev.profile.name;
        const parts = nextName.trim().split(/\s+/);
        const firstName = parts[0] || prev.profile.firstName;
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : nextName.slice(0, 2).toUpperCase();
        return {
          ...prev,
          profile: {
            ...prev.profile,
            ...patch,
            firstName,
            initials,
          },
        };
      });
      notify("Alterações salvas na sua conta.");
    },
    [notify]
  );

  const toggleDailyTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const toggleLessonCompleted = useCallback(
    (lessonId: string) => {
      setState((prev) => {
        const exists = prev.completedLessonIds.includes(lessonId);
        const next = exists
          ? prev.completedLessonIds.filter((x) => x !== lessonId)
          : [...prev.completedLessonIds, lessonId];
        return { ...prev, completedLessonIds: next };
      });
      notify("Progresso da aula atualizado.");
    },
    [notify]
  );

  const toggleLessonSaved = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.savedLessonIds.includes(lessonId);
      const next = exists
        ? prev.savedLessonIds.filter((x) => x !== lessonId)
        : [...prev.savedLessonIds, lessonId];
      return { ...prev, savedLessonIds: next };
    });
  }, []);

  const toggleMentorshipCheckin = useCallback(
    (sessionId: string) => {
      setState((prev) => {
        const target = prev.mentorshipSessions.find((s) => s.id === sessionId);
        if (!target || target.status === "encerrada") return prev;
        const nextChecked = !target.checkedIn;
        const delta = nextChecked ? -1 : 1;
        return {
          ...prev,
          mentorshipSessions: prev.mentorshipSessions.map((s) =>
            s.id === sessionId ? { ...s, checkedIn: nextChecked } : s
          ),
          quotas: {
            ...prev.quotas,
            mentorshipCheckinsRemaining: Math.max(
              0,
              prev.quotas.mentorshipCheckinsRemaining + delta
            ),
          },
        };
      });
      notify("Check-in de encontro atualizado.");
    },
    [notify]
  );

  const toggleAgentStep = useCallback((agentSlug: string, stepId: string) => {
    setState((prev) => {
      const current = prev.agentCompletedSteps[agentSlug] ?? [];
      const exists = current.includes(stepId);
      const next = exists
        ? current.filter((id) => id !== stepId)
        : [...current, stepId];
      return {
        ...prev,
        agentCompletedSteps: {
          ...prev.agentCompletedSteps,
          [agentSlug]: next,
        },
      };
    });
  }, []);

  const createStudioProject = useCallback(
    (input: {
      agentSlug: AgentSlug;
      clientName: string;
      businessId?: string;
      stack: StudioProject["stack"];
      monthlyMessagesEst: number;
      painDescription: string;
    }): StudioProject => {
      const template =
        AGENT_TEMPLATES.find((a) => a.slug === input.agentSlug) ??
        AGENT_TEMPLATES[0];
      const project: StudioProject = {
        id: `proj-${Date.now()}`,
        title: `${template.title.split(" para ")[0]} — ${input.clientName}`,
        clientName: input.clientName,
        businessId: input.businessId,
        agentSlug: input.agentSlug,
        stack: input.stack,
        monthlyMessagesEst: input.monthlyMessagesEst,
        status: "plano_pronto",
        createdAt: nowShortDate(),
        briefingAnswers: [
          { question: "Principal dor relatada", answer: input.painDescription || template.painSolved },
          { question: "Volume mensal estimado", answer: `${input.monthlyMessagesEst.toLocaleString("pt-BR")} mensagens/mês` },
          { question: "Stack de implantação escolhida", answer: input.stack },
        ],
        pendingItems: [
          { id: `pd-1-${Date.now()}`, label: "Horários, serviços/cardápio e dúvidas frequentes atualizados", timing: "adiantar", done: false },
          { id: `pd-2-${Date.now()}`, label: "Contato do responsável humano para transbordo", timing: "adiantar", done: false },
          {
            id: `pd-3-${Date.now()}`,
            label: template.hasHealthLgpdWarning
              ? "Assinatura do termo LGPD (somente agendamento, sem orientação médica)"
              : "Acesso ao número comercial de WhatsApp do cliente",
            timing: "pos_fechamento",
            done: false,
          },
        ],
        buildPrompts: [
          {
            id: `bp-1-${Date.now()}`,
            phase: "Fundação",
            title: `Prompt base seguro para ${input.clientName}`,
            prompt: `Atue como assistente de atendimento de ${input.clientName}. Responda em português do Brasil com clareza e frases curtas. ${template.hasHealthLgpdWarning ? "REGRA LGPD OBRIGATÓRIA: nunca dê diagnóstico nem indique remédio; encaminhe para equipe humana." : "Se o cliente relatar problema urgente ou reclamação, transfira imediatamente para um humano."}`,
            done: false,
          },
          {
            id: `bp-2-${Date.now()}`,
            phase: "Construção",
            title: "Fluxo de qualificação, horário e coleta de dados mínimos",
            prompt: `Estruture a conversa em no máximo 3 perguntas objetivas para ${input.clientName}, resolva a dor principal (${input.painDescription || template.painSolved}) e registre o resumo para o responsável.`,
            done: false,
          },
          {
            id: `bp-3-${Date.now()}`,
            phase: "Validação",
            title: "Bateria de aprovação pré-entrega (8 cenários reais)",
            prompt: "Teste: mensagem fora de hora, áudio curto, pedido fora de escopo, cliente irritado pedindo humano e limite de pausa quando o atendente responde manualmente.",
            done: false,
          },
        ],
        estimatedMonthlyHoursSaved: 14,
        risks: [
          "Repassar claramente no contrato os custos de mensagens WhatsApp acima de 1.000/mês (regra pós-out/2026).",
          ...(template.hasHealthLgpdWarning
            ? ["LGPD Saúde: proibido coletar prontuário ou sugerir conduta médica."]
            : ["Definir pausa automática quando o dono responder no WhatsApp."]),
        ],
      };

      setState((prev) => ({
        ...prev,
        studioProjects: [project, ...prev.studioProjects],
        quotas: {
          ...prev.quotas,
          studioUsed: prev.quotas.studioUsed + 1,
        },
      }));
      notify(`Plano criado para ${input.clientName}!`);
      return project;
    },
    [notify]
  );

  const toggleStudioPending = useCallback(
    (projectId: string, pendingId: string) => {
      setState((prev) => ({
        ...prev,
        studioProjects: prev.studioProjects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                pendingItems: p.pendingItems.map((it) =>
                  it.id === pendingId ? { ...it, done: !it.done } : it
                ),
              }
        ),
      }));
    },
    []
  );

  const toggleStudioPrompt = useCallback(
    (projectId: string, promptId: string) => {
      setState((prev) => ({
        ...prev,
        studioProjects: prev.studioProjects.map((p) =>
          p.id !== projectId
            ? p
            : {
                ...p,
                buildPrompts: p.buildPrompts.map((it) =>
                  it.id === promptId ? { ...it, done: !it.done } : it
                ),
              }
        ),
      }));
    },
    []
  );

  const addBusiness = useCallback(
    (input: {
      name: string;
      category: LocalBusiness["category"];
      neighborhood: string;
      contactName: string;
      whatsapp: string;
      instagram?: string;
      recommendedAgentSlug: AgentSlug;
      painNotes: string;
    }): LocalBusiness => {
      const biz: LocalBusiness = {
        id: `biz-${Date.now()}`,
        ...input,
        status: "nao_abordado",
        promotedToCrm: false,
        createdAt: "Hoje",
      };
      setState((prev) => ({
        ...prev,
        businesses: [biz, ...prev.businesses],
      }));
      notify(`${input.name} adicionado à Lista dos 20!`);
      return biz;
    },
    [notify]
  );

  const updateBusinessStatus = useCallback(
    (id: string, status: BusinessStatus) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === id ? { ...b, status } : b
        ),
      }));
    },
    []
  );

  const logListeningConversation = useCallback(
    (id: string, notes?: string) => {
      setState((prev) => ({
        ...prev,
        dailyListeningCount: prev.dailyListeningCount + 1,
        dailyTasks: prev.dailyTasks.map((t) =>
          t.category === "venda" ? { ...t, completed: true } : t
        ),
        businesses: prev.businesses.map((b) =>
          b.id === id
            ? {
                ...b,
                status: b.status === "nao_abordado" ? "escuta_feita" : b.status,
                listeningDoneToday: true,
                painNotes: notes ? notes : b.painNotes,
              }
            : b
        ),
      }));
      notify("Conversa de escuta registrada! Meta comercial de hoje concluída.");
    },
    [notify]
  );

  const promoteBusinessToCrm = useCallback(
    (id: string): CrmDeal | null => {
      const biz = stateRef.current.businesses.find((b) => b.id === id);
      if (!biz) return null;
      const existing = stateRef.current.deals.find((d) => d.businessId === id);
      if (existing) {
        notify(`${biz.name} já está no seu CRM.`, "neutral");
        return existing;
      }

      const template =
        AGENT_TEMPLATES.find((a) => a.slug === biz.recommendedAgentSlug) ??
        AGENT_TEMPLATES[0];
      const newDeal: CrmDeal = {
        id: `deal-${Date.now()}`,
        businessId: biz.id,
        companyName: biz.name,
        contactName: biz.contactName || "Responsável",
        contactWhatsapp: biz.whatsapp,
        contactEmail: "",
        agentSlug: biz.recommendedAgentSlug,
        projectTitle: template.title.split(" para ")[0],
        stage: biz.status === "reuniao_marcada" ? "conversa_demo" : "lista_escuta",
        setupValue: template.defaultSetup,
        monthlyValue: template.defaultMonthly,
        nextActionTitle: "Enviar mensagem curta de escuta e oferecer demo de 60s",
        nextActionDue: "2026-12-30",
        isOverdue: false,
        origin: "Lista dos 20",
        enteredAt: "Hoje",
        daysInStage: 0,
        activities: [
          {
            id: `act-${Date.now()}`,
            kind: "etapa",
            content: `Movido da Lista dos 20 negócios (${biz.neighborhood || "bairro"}). Dor anotada: ${biz.painNotes || "a confirmar na escuta"}.`,
            dateLabel: `Hoje · ${nowShortTime()}`,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === id ? { ...b, promotedToCrm: true } : b
        ),
        deals: [newDeal, ...prev.deals],
      }));
      notify(`${biz.name} enviado para o CRM da Primeira Venda!`);
      return newDeal;
    },
    [notify]
  );

  const addDeal = useCallback(
    (input: {
      companyName: string;
      contactName: string;
      contactWhatsapp?: string;
      contactEmail?: string;
      agentSlug: AgentSlug;
      projectTitle: string;
      setupValue: number;
      monthlyValue: number;
    }): CrmDeal => {
      const deal: CrmDeal = {
        id: `deal-${Date.now()}`,
        companyName: input.companyName,
        contactName: input.contactName,
        contactWhatsapp: input.contactWhatsapp ?? "",
        contactEmail: input.contactEmail ?? "",
        agentSlug: input.agentSlug,
        projectTitle: input.projectTitle,
        stage: "lista_escuta",
        setupValue: input.setupValue,
        monthlyValue: input.monthlyValue,
        nextActionTitle: "Fazer primeira conversa de escuta",
        nextActionDue: "2026-12-30",
        isOverdue: false,
        origin: "Cadastro manual",
        enteredAt: "Hoje",
        daysInStage: 0,
        activities: [
          {
            id: `act-${Date.now()}`,
            kind: "etapa",
            content: "Oportunidade criada manualmente no CRM.",
            dateLabel: `Hoje · ${nowShortTime()}`,
          },
        ],
      };
      setState((prev) => ({ ...prev, deals: [deal, ...prev.deals] }));
      notify(`Oportunidade criada para ${input.companyName}.`);
      return deal;
    },
    [notify]
  );

  const moveDealStage = useCallback(
    (dealId: string, stage: DealStage) => {
      const labels: Record<DealStage, string> = {
        lista_escuta: "Lista / Escuta",
        conversa_demo: "Conversa / Demo",
        proposta_enviada: "Proposta enviada",
        contrato_fechado: "Contrato fechado",
      };
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id !== dealId
            ? d
            : {
                ...d,
                stage,
                closedStatus: undefined,
                daysInStage: 0,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    kind: "etapa",
                    content: `Etapa alterada para "${labels[stage]}".`,
                    dateLabel: `Hoje · ${nowShortTime()}`,
                  },
                  ...d.activities,
                ],
              }
        ),
      }));
      notify(
        stage === "contrato_fechado"
          ? "Parabéns! Contrato marcado como fechado!"
          : `Movido para ${labels[stage]}.`
      );
    },
    [notify]
  );

  const closeDealStatus = useCallback(
    (
      dealId: string,
      status: "perdida" | "arquivada" | "desclassificada",
      reason?: string
    ) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id !== dealId
            ? d
            : {
                ...d,
                closedStatus: status,
                lossReason: reason || "Encerrada pelo usuário",
              }
        ),
      }));
      notify("Oportunidade movida para Encerradas.", "neutral");
    },
    [notify]
  );

  const addDealActivity = useCallback(
    (dealId: string, kind: DealActivity["kind"], content: string) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id !== dealId
            ? d
            : {
                ...d,
                activities: [
                  {
                    id: `act-${Date.now()}`,
                    kind,
                    content,
                    dateLabel: `Hoje · ${nowShortTime()}`,
                    completed: kind === "tarefa" ? false : undefined,
                  },
                  ...d.activities,
                ],
              }
        ),
      }));
      notify("Registro salvo na ficha da oportunidade.");
    },
    [notify]
  );

  const toggleDealActivityDone = useCallback(
    (dealId: string, activityId: string) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id !== dealId
            ? d
            : {
                ...d,
                activities: d.activities.map((a) =>
                  a.id === activityId ? { ...a, completed: !a.completed } : a
                ),
              }
        ),
      }));
    },
    []
  );

  const updateDealNextAction = useCallback(
    (dealId: string, title: string, due: string) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id !== dealId
            ? d
            : {
                ...d,
                nextActionTitle: title,
                nextActionDue: due,
                isOverdue: false,
              }
        ),
      }));
      notify("Próxima ação atualizada.");
    },
    [notify]
  );

  const addMeeting = useCallback(
    (input: {
      companyName: string;
      contactName: string;
      dealId?: string;
      title: string;
      kind: Meeting["kind"];
      dateLabel: string;
      timeLabel: string;
      durationMin: number;
      clientRecordingConsent: boolean;
      status?: Meeting["status"];
      aiScore?: number;
      summary?: string;
    }): Meeting => {
      const m: Meeting = {
        id: `meet-${Date.now()}`,
        ...input,
        status: input.status ?? "proxima",
      };
      setState((prev) => ({
        ...prev,
        meetings: [m, ...prev.meetings],
      }));
      notify(
        input.kind === "Simulação"
          ? "Simulação registrada no histórico!"
          : `Reunião agendada com ${input.companyName}.`
      );
      return m;
    },
    [notify]
  );

  const createProposal = useCallback(
    (input: {
      dealId?: string;
      companyName: string;
      contactName: string;
      agentSlug: AgentSlug;
      setupValue: number;
      monthlyValue: number;
      estimatedWhatsappCost: number;
      includesLgpdClause: boolean;
      includesWhatsappClause: boolean;
    }): Proposal => {
      const template =
        AGENT_TEMPLATES.find((a) => a.slug === input.agentSlug) ??
        AGENT_TEMPLATES[0];
      const slugBase = input.companyName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const token = `${slugBase || "proposta"}-${Date.now().toString(36).slice(-4)}`;

      const proposal: Proposal = {
        id: `prop-${Date.now()}`,
        publicToken: token,
        dealId: input.dealId,
        versionLabel: "V01",
        title: `${template.title} — ${input.companyName}`,
        companyName: input.companyName,
        contactName: input.contactName || "Responsável",
        agentSlug: input.agentSlug,
        status: "rascunho",
        setupValue: input.setupValue,
        monthlyValue: input.monthlyValue,
        estimatedWhatsappCost: input.estimatedWhatsappCost,
        includesLgpdClause: input.includesLgpdClause,
        includesWhatsappClause: input.includesWhatsappClause,
        validUntilLabel: "15 dias",
        updatedAtLabel: nowShortDate(),
        scopeItems: [
          `Configuração completa de ${template.title} no WhatsApp`,
          "Bateria de 8 testes obrigatórios pré-entrega + 7 dias de acompanhamento assistido",
          "Manutenção mensal de mensagens, horários e estabilidade do fluxo",
          ...(input.includesLgpdClause
            ? ["Trava de segurança LGPD (somente atendimento administrativo e agendamento)"]
            : []),
        ],
        outOfScopeItems: [
          "Gestão de tráfego pago ou criação de artes/vídeos",
          "Disparo de mensagens em massa sem consentimento",
        ],
        clientPrerequisites: [
          "Informações atualizadas de horários, serviços/cardápio e responsável humano",
          "Acesso à conta comercial do WhatsApp do negócio",
        ],
        linkActive: true,
        views: [],
      };

      setState((prev) => ({
        ...prev,
        proposals: [proposal, ...prev.proposals],
        quotas: {
          ...prev.quotas,
          proposalsUsed: prev.quotas.proposalsUsed + 1,
        },
      }));
      notify(`Proposta criada para ${input.companyName}!`);
      return proposal;
    },
    [notify]
  );

  const updateProposalStatus = useCallback(
    (id: string, status: ProposalStatus) => {
      setState((prev) => {
        const target = prev.proposals.find((p) => p.id === id);
        return {
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.id !== id
              ? p
              : {
                  ...p,
                  status,
                  sentAtLabel:
                    status === "enviada" && !p.sentAtLabel
                      ? `Hoje · ${nowShortTime()}`
                      : p.sentAtLabel,
                }
          ),
          deals:
            target?.dealId && (status === "enviada" || status === "aceita")
              ? prev.deals.map((d) =>
                  d.id === target.dealId
                    ? {
                        ...d,
                        stage:
                          status === "aceita"
                            ? "contrato_fechado"
                            : "proposta_enviada",
                      }
                    : d
                )
              : prev.deals,
        };
      });
      notify(
        status === "aceita"
          ? "Contrato confirmado! Deal atualizado para Contrato fechado."
          : status === "enviada"
            ? "Proposta marcada como enviada — link rastreado ativo!"
            : "Status da proposta atualizado."
      );
    },
    [notify]
  );

  const toggleProposalLinkActive = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        proposals: prev.proposals.map((p) =>
          p.id === id ? { ...p, linkActive: !p.linkActive } : p
        ),
      }));
      notify("Visibilidade do link público atualizada.", "neutral");
    },
    [notify]
  );

  const syncProposalViews = useCallback(async (token: string) => {
    try {
      const res = await fetch(`/api/propostas/${encodeURIComponent(token)}/track`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        views?: Proposal["views"];
      };
      if (data.views && data.views.length > 0) {
        setState((prev) => ({
          ...prev,
          proposals: prev.proposals.map((p) =>
            p.publicToken === token ? { ...p, views: data.views! } : p
          ),
        }));
      }
    } catch {
      // silencioso
    }
  }, []);

  const addMentorConversation = useCallback(
    (title: string, contextRef?: string): MentorConversation => {
      const conv: MentorConversation = {
        id: `conv-${Date.now()}`,
        title,
        contextRef,
        updatedAtLabel: "Agora",
        saved: false,
        messages: [],
      };
      setState((prev) => ({
        ...prev,
        mentorConversations: [conv, ...prev.mentorConversations],
      }));
      return conv;
    },
    []
  );

  const appendMentorMessage = useCallback(
    (conversationId: string, role: "user" | "assistant", content: string) => {
      setState((prev) => ({
        ...prev,
        mentorConversations: prev.mentorConversations.map((c) =>
          c.id !== conversationId
            ? c
            : {
                ...c,
                updatedAtLabel: "Agora",
                messages: [
                  ...c.messages,
                  {
                    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                    role,
                    content,
                    timeLabel: nowShortTime(),
                  },
                ],
              }
        ),
      }));
    },
    []
  );

  const toggleSaveMentorConversation = useCallback((conversationId: string) => {
    setState((prev) => ({
      ...prev,
      mentorConversations: prev.mentorConversations.map((c) =>
        c.id === conversationId ? { ...c, saved: !c.saved } : c
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    if (persistTimerRef.current !== null) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    dirtyPersistRef.current = false;
    window.localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_PLATFORM_STATE);
    notify("Dados de demonstração restaurados.", "neutral");
  }, [notify]);

  const brand = useMemo(
    () =>
      BRAND_PRESETS[state.profile.brandPreset] ??
      BRAND_PRESETS["rico-sem-diploma"],
    [state.profile.brandPreset]
  );

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      brand,
      hydrated,
      notify,
      toggleTheme,
      setTheme,
      setBrandPreset,
      setCookieConsent,
      toggleSidebar,
      updateProfile,
      toggleDailyTask,
      toggleLessonCompleted,
      toggleLessonSaved,
      toggleMentorshipCheckin,
      toggleAgentStep,
      createStudioProject,
      toggleStudioPending,
      toggleStudioPrompt,
      addBusiness,
      updateBusinessStatus,
      logListeningConversation,
      promoteBusinessToCrm,
      addDeal,
      moveDealStage,
      closeDealStatus,
      addDealActivity,
      toggleDealActivityDone,
      updateDealNextAction,
      addMeeting,
      createProposal,
      updateProposalStatus,
      toggleProposalLinkActive,
      syncProposalViews,
      addMentorConversation,
      appendMentorMessage,
      toggleSaveMentorConversation,
      resetDemoData,
    }),
    [
      state,
      brand,
      hydrated,
      notify,
      toggleTheme,
      setTheme,
      setBrandPreset,
      setCookieConsent,
      toggleSidebar,
      updateProfile,
      toggleDailyTask,
      toggleLessonCompleted,
      toggleLessonSaved,
      toggleMentorshipCheckin,
      toggleAgentStep,
      createStudioProject,
      toggleStudioPending,
      toggleStudioPrompt,
      addBusiness,
      updateBusinessStatus,
      logListeningConversation,
      promoteBusinessToCrm,
      addDeal,
      moveDealStage,
      closeDealStatus,
      addDealActivity,
      toggleDealActivityDone,
      updateDealNextAction,
      addMeeting,
      createProposal,
      updateProposalStatus,
      toggleProposalLinkActive,
      syncProposalViews,
      addMentorConversation,
      appendMentorMessage,
      toggleSaveMentorConversation,
      resetDemoData,
    ]
  );

  return (
    <PlatformNotifyContext.Provider value={notify}>
      <PlatformContext.Provider value={value}>
        <PlatformToastsContext.Provider value={toasts}>
          {children}
        </PlatformToastsContext.Provider>
      </PlatformContext.Provider>
    </PlatformNotifyContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform deve ser usado dentro de PlatformProvider");
  }
  return ctx;
}

export function usePlatformToasts() {
  return useContext(PlatformToastsContext);
}

export function usePlatformNotify() {
  return useContext(PlatformNotifyContext);
}
