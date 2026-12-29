"use client";

import { COURSE_MODULES, MENTORSHIP_RECORDINGS } from "@/lib/data/seed";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { PhaseHub } from "@/components/ui/PhaseHub";

export default function TrilhaInicioPage() {
  const { state } = usePlatform();
  const allCourseLessons = COURSE_MODULES.flatMap((m) => m.lessons);
  const totalLessons = allCourseLessons.length;
  const doneCourseLessons = allCourseLessons.filter((l) =>
    state.completedLessonIds.includes(l.id)
  ).length;
  const openSessions = state.mentorshipSessions.filter(
    (s) => s.status === "aberta"
  ).length;

  return (
    <PhaseHub
      phaseLabel="Fase 1 · 1 hora por dia"
      firstName={state.profile.firstName}
      phaseName="Trilha"
      lead="Sem aulas teóricas infinitas: são 3 módulos distribuídos em 8 semanas com 1 entrega concreta por semana — e a venda começa em paralelo já na Semana 1."
      sections={[
        {
          id: "modulos",
          chipLabel: "Módulos e Aulas",
          title: "3 Módulos (8 semanas · 1h/dia)",
          description:
            "Base de IA sem enrolação, Implementação dos 3 agentes validados e Primeira Venda para quem nunca abordou um empresário.",
          statLabel: `${doneCourseLessons} de ${totalLessons} aulas concluídas`,
          previewSummary:
            "Cada aula traz entrega prática da semana + 1 micro-ação paralela para a Lista dos 20 negócios.",
          ctaLabel: "Abrir Módulos",
          href: "/trilha/modulos",
        },
        {
          id: "encontros",
          chipLabel: "Encontros ao vivo",
          title: "Plantões semanais & correção de ligações",
          description:
            "Participe dos encontros da turma para destravar sua abordagem, revisar sua Lista dos 20 e assistir às gravações.",
          statLabel: `${openSessions} encontros abertos · ${MENTORSHIP_RECORDINGS.length} gravações`,
          previewSummary: `Você tem ${state.quotas.mentorshipCheckinsRemaining} check-ins disponíveis (${state.quotas.mentorshipCheckinsRollover} guardados de meses anteriores).`,
          ctaLabel: "Ver Encontros",
          href: "/trilha/encontros",
        },
        {
          id: "conquistas",
          chipLabel: "Conquistas",
          title: "Marcos reais (e certificado de curso livre)",
          description:
            "Acompanhe seus marcos concretos: 1º agente funcionando, 20 negócios mapeados, 1ª proposta enviada e 1º contrato fechado.",
          statLabel: "Foco no 1º contrato",
          previewSummary:
            "O certificado de curso livre é liberado conforme conclui as aulas — mas o marco principal é sua primeira venda.",
          ctaLabel: "Ver Conquistas",
          href: "/conquistas",
        },
      ]}
      closingTitle="Pronto para ir direto à prática?"
      closingText="Você não precisa terminar todas as aulas para olhar os 3 agentes validados ou começar sua Lista dos 20 no bairro."
      closingCtaLabel="Ir para 3 Agentes Validados"
      closingHref="/agentes"
    />
  );
}
