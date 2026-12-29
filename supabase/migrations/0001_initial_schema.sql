-- ============================================================================
-- Plataforma RSD ("Do Zero ao Primeiro Cliente de IA")
-- Schema PostgreSQL + Supabase Auth + RLS + Storage Buckets
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Perfis de Alunos e Branding White-Label de Propostas
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  avatar_url text,
  plan_label text not null default 'Turma Piloto · Anual',
  timezone text not null default 'America/Sao_Paulo',
  locale text not null default 'pt-BR',
  theme text not null default 'claro' check (theme in ('claro', 'escuro')),
  brand_preset text not null default 'primeiro-cliente',
  company_name text default '',
  company_logo_url text,
  proposal_primary_color text not null default '#0d9468',
  proposal_secondary_color text not null default '#0c1b20',
  proposal_accent_color text not null default '#dff7ee',
  commercial_email text default '',
  commercial_whatsapp text default '',
  commercial_site text default '',
  payment_link text default '',
  signer_name text default '',
  google_calendar_email text,
  cookie_consent text check (cookie_consent in ('necessary', 'all')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Progresso das Aulas (Trilha 8 Semanas / 3 Módulos)
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_slug text not null,
  lesson_id text not null,
  completed boolean not null default false,
  saved boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- 3. Rotina Diária de 1h/dia ("Sua 1 hora de hoje")
create table if not exists public.daily_plan_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_date date not null default current_date,
  task_key text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, plan_date, task_key)
);

-- 4. Check-ins de Encontros ao Vivo / Mentorias
create table if not exists public.mentorship_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  status text not null default 'confirmado' check (status in ('confirmado', 'presente', 'cancelado')),
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

-- 5. Checklist de Implementação e Aprovação Pré-Entrega dos 3 Agentes
create table if not exists public.agent_checklist_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  agent_slug text not null,
  provider text not null default 'meta' check (provider in ('meta', 'evolution')),
  step_id text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, agent_slug, step_id)
);

-- 6. Lista dos 20 Negócios do Bairro (Semana 1 em paralelo)
create table if not exists public.local_businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  neighborhood text not null default '',
  contact_name text not null default '',
  whatsapp text not null default '',
  instagram text default '',
  recommended_agent_slug text not null default 'clinicas-estetica',
  status text not null default 'nao_abordado'
    check (status in ('nao_abordado', 'escuta_feita', 'reuniao_marcada', 'proposta_enviada', 'cliente_fechado')),
  pain_notes text default '',
  listening_done_at timestamptz,
  promoted_to_crm boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Projetos Adaptados no Estúdio Rápido
create table if not exists public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.local_businesses(id) on delete set null,
  agent_slug text not null,
  title text not null,
  client_name text not null,
  stack text not null default 'whatsapp-oficial',
  monthly_messages_est integer not null default 1200,
  client_requirements jsonb not null default '[]'::jsonb,
  pending_confirmations jsonb not null default '[]'::jsonb,
  status text not null default 'plano_pronto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Oportunidades no CRM da Primeira Venda (4 Etapas)
create table if not exists public.crm_deals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid references public.local_businesses(id) on delete set null,
  studio_project_id uuid references public.studio_projects(id) on delete set null,
  company_name text not null,
  contact_name text not null default '',
  contact_whatsapp text not null default '',
  contact_email text not null default '',
  agent_slug text not null default 'clinicas-estetica',
  project_title text not null,
  stage text not null default 'lista_escuta'
    check (stage in ('lista_escuta', 'conversa_demo', 'proposta_enviada', 'contrato_fechado')),
  closed_status text check (closed_status in ('perdida', 'arquivada', 'desclassificada')),
  loss_reason text,
  setup_value numeric(10, 2) not null default 0,
  monthly_value numeric(10, 2) not null default 0,
  next_action_title text,
  next_action_due date,
  origin text not null default 'Lista dos 20',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Atividades, Notas, Tarefas e Conversas do CRM
create table if not exists public.deal_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  deal_id uuid not null references public.crm_deals(id) on delete cascade,
  kind text not null check (kind in ('nota', 'tarefa', 'conversa', 'roteiro', 'etapa', 'proposta', 'reuniao')),
  content text not null,
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

-- 10. Reuniões, Simulações e Gravações (com consentimento explícito)
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  deal_id uuid references public.crm_deals(id) on delete set null,
  company_name text not null,
  title text not null,
  kind text not null default 'descoberta' check (kind in ('descoberta', 'demo', 'simulacao', 'followup')),
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 30,
  status text not null default 'agendada' check (status in ('agendada', 'pendente', 'realizada')),
  client_recording_consent boolean not null default false,
  audio_storage_path text,
  ai_score integer,
  ai_summary text,
  ai_feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 11. Propostas Comerciais e Contratos com Link Público Rastreável
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  deal_id uuid references public.crm_deals(id) on delete set null,
  public_token text unique not null,
  version_label text not null default 'V01',
  title text not null,
  company_name text not null,
  contact_name text not null default '',
  agent_slug text not null default 'clinicas-estetica',
  status text not null default 'rascunho' check (status in ('rascunho', 'enviada', 'aceita', 'recusada')),
  setup_value numeric(10, 2) not null default 1200,
  monthly_value numeric(10, 2) not null default 400,
  estimated_whatsapp_cost numeric(10, 2) not null default 0,
  includes_lgpd_clause boolean not null default true,
  includes_whatsapp_clause boolean not null default true,
  valid_until date,
  scope_items jsonb not null default '[]'::jsonb,
  out_of_scope_items jsonb not null default '[]'::jsonb,
  link_active boolean not null default true,
  sent_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Telemetria de Abertura de Propostas (aberturas + tempo de leitura)
create table if not exists public.proposal_views (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals(id) on delete cascade,
  opened_at timestamptz not null default now(),
  dwell_seconds integer not null default 0,
  user_agent text
);

-- 13. Conversas do Mentor IA
create table if not exists public.mentor_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  context_ref text,
  saved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mentor_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.mentor_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 14. Chamados de Suporte
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null,
  description text not null,
  product_area text not null default 'Outros assuntos',
  status text not null default 'aberto',
  created_at timestamptz not null default now()
);

-- 15. Franquias / Cotas Mensais
create table if not exists public.usage_quotas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month_ref date not null,
  meetings_minutes_used integer not null default 0,
  proposals_used integer not null default 0,
  studio_adaptations_used integer not null default 0,
  mentorship_checkins_used integer not null default 0,
  mentorship_rollover integer not null default 2,
  unique (user_id, month_ref)
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.daily_plan_checks enable row level security;
alter table public.mentorship_checkins enable row level security;
alter table public.agent_checklist_progress enable row level security;
alter table public.local_businesses enable row level security;
alter table public.studio_projects enable row level security;
alter table public.crm_deals enable row level security;
alter table public.deal_activities enable row level security;
alter table public.meetings enable row level security;
alter table public.proposals enable row level security;
alter table public.proposal_views enable row level security;
alter table public.mentor_conversations enable row level security;
alter table public.mentor_messages enable row level security;
alter table public.support_tickets enable row level security;
alter table public.usage_quotas enable row level security;

-- Policies do próprio usuário
create policy "profiles_own" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "lesson_progress_own" on public.lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_plan_own" on public.daily_plan_checks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mentorship_checkins_own" on public.mentorship_checkins for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "agent_checklist_own" on public.agent_checklist_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "local_businesses_own" on public.local_businesses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "studio_projects_own" on public.studio_projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "crm_deals_own" on public.crm_deals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "deal_activities_own" on public.deal_activities for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meetings_own" on public.meetings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "proposals_own" on public.proposals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mentor_conversations_own" on public.mentor_conversations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "mentor_messages_own" on public.mentor_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "support_tickets_own" on public.support_tickets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "usage_quotas_own" on public.usage_quotas for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Leitura pública de proposta ativa via token (sem login) e registro de visualização
create policy "proposals_public_read_by_token" on public.proposals
  for select using (link_active = true);

create policy "proposal_views_owner_read" on public.proposal_views
  for select using (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_views.proposal_id and p.user_id = auth.uid()
    )
  );

create policy "proposal_views_public_insert" on public.proposal_views
  for insert with check (
    exists (
      select 1 from public.proposals p
      where p.id = proposal_views.proposal_id and p.link_active = true
    )
  );

-- Storage Buckets sugeridos (executar via Supabase Dashboard ou CLI)
-- insert into storage.buckets (id, name, public) values
--   ('mentorship-recordings', 'mentorship-recordings', false),
--   ('meeting-recordings', 'meeting-recordings', false),
--   ('brand-assets', 'brand-assets', true),
--   ('support-attachments', 'support-attachments', false);
