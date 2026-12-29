import type { BrandPresetId } from "@/config/brand";

export type ThemeMode = "claro" | "escuro";
export type LocaleCode = "PT" | "ES" | "EN";
export type AgentSlug =
  | "clinicas-estetica"
  | "sdr-anunciantes"
  | "restaurante-delivery";

export type BusinessStatus =
  | "nao_abordado"
  | "escuta_feita"
  | "reuniao_marcada"
  | "proposta_enviada"
  | "cliente_fechado";

export type DealStage =
  | "lista_escuta"
  | "conversa_demo"
  | "proposta_enviada"
  | "contrato_fechado";

export type ProposalStatus = "rascunho" | "enviada" | "aceita" | "recusada";

export interface UserProfile {
  name: string;
  firstName: string;
  initials: string;
  avatarUrl?: string | null;
  email: string;
  planLabel: string;
  timezone: string;
  timezoneLabel: string;
  locale: LocaleCode;
  theme: ThemeMode;
  brandPreset: BrandPresetId;
  companyName: string;
  signerName: string;
  proposalPrimaryColor: string;
  proposalSecondaryColor: string;
  proposalAccentColor: string;
  commercialEmail: string;
  commercialWhatsapp: string;
  commercialSite: string;
  paymentLink: string;
  googleCalendarEmail: string | null;
  cookieConsent: "necessary" | "all" | null;
  emailPrefs: {
    resultadosProntos: boolean;
    lembretesEncontros: boolean;
    usoDoPlano: boolean;
    proximoPasso: boolean;
  };
}

export interface DailyTask {
  id: string;
  title: string;
  durationMin: number;
  category: "aula" | "pratica" | "venda";
  href: string;
  completed: boolean;
}

export interface LessonMaterial {
  id: string;
  name: string;
  type: string;
  size: string;
  summary: string;
}

export interface Lesson {
  id: string;
  moduleSlug: string;
  week: number;
  order: number;
  title: string;
  duration: string;
  summary: string;
  weeklyDeliverable: string;
  parallelSalesAction: string;
  videoPreviewLabel: string;
  topics: string[];
  materials: LessonMaterial[];
}

export interface CourseModule {
  slug: string;
  number: number;
  weeksLabel: string;
  title: string;
  shortDesc: string;
  outcome: string;
  lessons: Lesson[];
}

export interface CaixaRapidoLesson {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  instructor?: string;
  duration: string;
  summary: string;
  videoPreviewLabel: string;
  topics: string[];
  materials: LessonMaterial[];
}

export interface MentorshipSession {
  id: string;
  dateIso: string;
  dayLabel: string;
  weekday: string;
  timeRange: string;
  durationMin: number;
  title: string;
  mentor: string;
  track: "Implementação" | "Primeira Venda" | "Correção de Call";
  description: string;
  status: "aberta" | "encerrada";
  checkedIn: boolean;
}

export interface MentorshipRecording {
  id: string;
  dateLabel: string;
  title: string;
  mentor: string;
  track: "Implementação" | "Primeira Venda" | "Correção de Call";
  duration: string;
  summary: string;
  hasMaterial: boolean;
  materialName?: string;
}

export interface DemoChatMessage {
  sender: "cliente" | "agente";
  text: string;
  time: string;
}

export interface AgentStep {
  id: string;
  phase: string;
  title: string;
  detail: string;
  provider?: "ambos" | "meta" | "evolution";
  isPreDeliveryGate?: boolean;
}

export interface AgentTemplate {
  slug: AgentSlug;
  badge: string;
  title: string;
  subtitle: string;
  painSolved: string;
  realCaseSummary: string;
  realCaseMetric: string;
  suggestedSetupRange: string;
  suggestedMonthlyRange: string;
  defaultSetup: number;
  defaultMonthly: number;
  defaultMonthlyMessages: number;
  estimatedToolCost: number;
  hasHealthLgpdWarning: boolean;
  lgpdRuleText?: string;
  updatedAt: string;
  demoClientName: string;
  demoMessages: DemoChatMessage[];
  requiredTools: { name: string; costHint: string; role: string }[];
  optionalTools: { name: string; costHint: string; role: string }[];
  implementationSteps: AgentStep[];
  contractClauses: string[];
}

export interface StudioProject {
  id: string;
  title: string;
  clientName: string;
  businessId?: string;
  agentSlug: AgentSlug;
  stack: "whatsapp-oficial" | "evolution-n8n" | "lovable-supabase";
  monthlyMessagesEst: number;
  status: "plano_pronto" | "proposta_enviada";
  createdAt: string;
  briefingAnswers: { question: string; answer: string }[];
  pendingItems: { id: string; label: string; timing: "adiantar" | "pos_fechamento"; done: boolean }[];
  buildPrompts: { id: string; phase: "Fundação" | "Construção" | "Validação"; title: string; prompt: string; done: boolean }[];
  estimatedMonthlyHoursSaved: number;
  risks: string[];
}

export interface LocalBusiness {
  id: string;
  name: string;
  category:
    | "Clínica / Estética"
    | "Negócio que anuncia"
    | "Restaurante / Delivery"
    | "Serviço local";
  neighborhood: string;
  contactName: string;
  whatsapp: string;
  instagram?: string;
  recommendedAgentSlug: AgentSlug;
  status: BusinessStatus;
  painNotes: string;
  listeningDoneToday?: boolean;
  promotedToCrm: boolean;
  createdAt: string;
}

export interface DealActivity {
  id: string;
  kind: "nota" | "tarefa" | "conversa" | "roteiro" | "etapa" | "proposta" | "reuniao";
  content: string;
  dateLabel: string;
  completed?: boolean;
}

export interface CrmDeal {
  id: string;
  businessId?: string;
  studioProjectId?: string;
  companyName: string;
  contactName: string;
  contactWhatsapp: string;
  contactEmail: string;
  agentSlug: AgentSlug;
  projectTitle: string;
  stage: DealStage;
  closedStatus?: "perdida" | "arquivada" | "desclassificada";
  lossReason?: string;
  setupValue: number;
  monthlyValue: number;
  nextActionTitle: string;
  nextActionDue: string; // YYYY-MM-DD
  isOverdue: boolean;
  origin: string;
  enteredAt: string;
  daysInStage: number;
  activities: DealActivity[];
}

export interface Meeting {
  id: string;
  dealId?: string;
  companyName: string;
  contactName: string;
  title: string;
  kind: "Descoberta" | "Demonstração" | "Simulação" | "Fechamento";
  dateLabel: string;
  timeLabel: string;
  durationMin: number;
  status: "proxima" | "revisar" | "realizada";
  clientRecordingConsent: boolean;
  aiScore?: number;
  summary?: string;
  pains?: string[];
  objections?: string[];
  nextSteps?: string[];
  openQuestions?: string[];
}

export interface ProposalViewEvent {
  id: string;
  openedAtLabel: string;
  dwellSeconds: number;
}

export interface Proposal {
  id: string;
  publicToken: string;
  dealId?: string;
  versionLabel: string;
  title: string;
  companyName: string;
  contactName: string;
  agentSlug: AgentSlug;
  status: ProposalStatus;
  setupValue: number;
  monthlyValue: number;
  estimatedWhatsappCost: number;
  includesLgpdClause: boolean;
  includesWhatsappClause: boolean;
  validUntilLabel: string;
  updatedAtLabel: string;
  sentAtLabel?: string;
  scopeItems: string[];
  outOfScopeItems: string[];
  clientPrerequisites: string[];
  linkActive: boolean;
  views: ProposalViewEvent[];
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timeLabel: string;
}

export interface MentorConversation {
  id: string;
  title: string;
  contextRef?: string;
  updatedAtLabel: string;
  saved: boolean;
  messages: MentorMessage[];
}

export interface SupportGuide {
  slug: string;
  area: "Primeira Semana" | "Agentes & Custos" | "Vendas & Propostas" | "Conta & LGPD";
  title: string;
  readTime: string;
  summary: string;
  steps: string[];
}

export interface SupportFaq {
  id: string;
  category: "Produto e método" | "Agentes e custos" | "Primeira venda" | "LGPD e conta";
  question: string;
  answer: string;
}

export interface UsageQuotas {
  meetingsMinutesUsed: number;
  meetingsMinutesLimit: number;
  proposalsUsed: number;
  proposalsLimit: number;
  studioUsed: number;
  studioLimit: number;
  mentorshipCheckinsRemaining: number;
  mentorshipCheckinsRollover: number;
}

export interface PlatformState {
  profile: UserProfile;
  sidebarCollapsed: boolean;
  dailyTasks: DailyTask[];
  completedLessonIds: string[];
  savedLessonIds: string[];
  agentCompletedSteps: Record<string, string[]>;
  mentorshipSessions: MentorshipSession[];
  studioProjects: StudioProject[];
  businesses: LocalBusiness[];
  deals: CrmDeal[];
  meetings: Meeting[];
  proposals: Proposal[];
  mentorConversations: MentorConversation[];
  quotas: UsageQuotas;
  dailyListeningCount: number;
}
