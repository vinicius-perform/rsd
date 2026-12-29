# Primeiro Cliente IA / RSD — Plataforma Web

Plataforma prática construída com **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **CSS Modules**, **View Transitions API** e arquitetura pronta para **Supabase Auth/Postgres/Storage** + **Gemini/OpenAI**.

## Arquitetura & Módulos

- **Painel (`/inicio`):** vídeos de orientação com abas deslizantes, checklist interativo **Sua 1 hora de hoje**, **Termômetro do 1º Contrato**, relógio ao vivo com fuso configurável e alertas do CRM.
- **Fase 1 — Trilha (`/trilha/*`):** 3 módulos em 8 semanas (1h/dia), entregas semanais, ação comercial paralela desde a Semana 1, sala de aula e encontros ao vivo com gravações.
- **Fase 2 — 3 Agentes Validados (`/agentes/*`):** Clínicas & Estética (com trava educativa LGPD saúde), SDR para Anunciantes e Restaurante/Delivery — com simulador interativo de conversa WhatsApp, calculadora transparente de custos (pós-out/2026), checklist de aprovação pré-entrega e Adaptador Rápido (`/agentes/estudio`).
- **Fase 3 — Primeira Venda (`/vender/*`):** Lista dos 20 negócios do bairro com roteiros de escuta, CRM Kanban responsivo (4 colunas → abas no mobile), Reuniões & Simulador de Objeções, Propostas & Contratos com link público rastreado (`/proposta/[token]`) e Métricas com simulação honesta de 6 meses.
- **Transversais:** Mentor IA flutuante + tela cheia (`/mentor`), Conquistas & Certificado de Curso Livre (`/conquistas`), Central de Ajuda (`/suporte`) e Conta com branding white-label e seletor de marca A/B (`/conta`).

## Rodar localmente

```bash
npm install
npm run dev
```

Sem variáveis de ambiente configuradas, a aplicação funciona automaticamente em **Modo Demonstração Persistente** (`localStorage`).

## Conectar Supabase e IA em produção

1. Copie `.env.example` para `.env.local` (ou configure nas variáveis de ambiente da Vercel):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` ou `OPENAI_API_KEY`
   - `NEXT_PUBLIC_BRAND_PRESET` (`primeiro-cliente` ou `rico-sem-diploma`)
2. Aplique o schema inicial em `supabase/migrations/0001_initial_schema.sql` no SQL Editor do Supabase.

## Deploy (Vercel)

Importe este repositório (`vinicius-perform/rsd`) na Vercel — o projeto usa o preset padrão de **Next.js** (`npm run build`) sem dependências adicionais.
