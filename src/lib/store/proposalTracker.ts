import type { ProposalViewEvent } from "@/lib/data/types";

// Store leve em memória no servidor para registrar aberturas reais da rota pública /proposta/[token]
// Quando Supabase estiver configurado, a rota API persiste em public.proposal_views.
const globalForTracker = globalThis as unknown as {
  __rsdProposalViews?: Record<string, ProposalViewEvent[]>;
};

if (!globalForTracker.__rsdProposalViews) {
  globalForTracker.__rsdProposalViews = {
    "odonto-sorriso-v1": [
      { id: "vw-seed-1", openedAtLabel: "25 dez · 10:14", dwellSeconds: 92 },
    ],
  };
}

export function getServerProposalViews(token: string): ProposalViewEvent[] {
  return globalForTracker.__rsdProposalViews?.[token] ?? [];
}

export function recordServerProposalView(
  token: string,
  dwellSeconds = 0
): ProposalViewEvent[] {
  if (!globalForTracker.__rsdProposalViews) {
    globalForTracker.__rsdProposalViews = {};
  }
  const list = globalForTracker.__rsdProposalViews[token] ?? [];
  const now = new Date();
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  })
    .format(now)
    .replace(",", " ·");

  if (dwellSeconds > 0 && list.length > 0 && list[0].id.startsWith("vw-live-")) {
    list[0] = {
      ...list[0],
      dwellSeconds: Math.max(list[0].dwellSeconds, dwellSeconds),
    };
  } else {
    list.unshift({
      id: `vw-live-${Date.now()}`,
      openedAtLabel: formatted,
      dwellSeconds,
    });
  }

  globalForTracker.__rsdProposalViews[token] = list.slice(0, 20);
  return globalForTracker.__rsdProposalViews[token];
}
