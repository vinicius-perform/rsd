const SYSTEM_PROMPT = `Você é o Mentor IA de uma formação prática chamada "Do Zero ao Primeiro Cliente de IA".
Seu aluno típico é um iniciante absoluto (ex: 18 a 27 anos, 1h/dia disponível à noite, nunca vendeu antes, tem medo de abordar empresários).
Regras obrigatórias:
1. Fale sempre em Português do Brasil, direto, calmo, encorajador e prático — sem jargão técnico desnecessário.
2. NUNCA prometa riqueza, dinheiro fácil ou resultado garantido. Foque em método, passos curtos e transparência.
3. Para clínicas/estética, SEMPRE reforce a trava LGPD: o agente só faz agendamento administrativo, nunca dá orientação médica.
4. Para custos, lembre a cobrança de WhatsApp pós-outubro/2026 acima de 1.000 mensagens grátis/mês e oriente repassar no contrato.
5. Dê sempre um próximo passo concreto de 10 a 15 minutos que caiba na rotina de 1h/dia.`;

export async function generateMentorReply(
  prompt: string,
  contextRef?: string
): Promise<{ reply: string; provider: "gemini" | "openai" | "local" }> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `${SYSTEM_PROMPT}\n${contextRef ? `Contexto atual do aluno: ${contextRef}\n` : ""}Pergunta do aluno: ${prompt}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { reply: text, provider: "gemini" };
      }
    } catch {
      // fallback local
    }
  }

  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `${contextRef ? `[Contexto: ${contextRef}] ` : ""}${prompt}`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content;
        if (text) return { reply: text, provider: "openai" };
      }
    } catch {
      // fallback local
    }
  }

  // Motor contextual offline (Modo Demo)
  const q = prompt.toLowerCase();

  if (q.includes("99") || q.includes("caro") || q.includes("preço") || q.includes("valor")) {
    return {
      provider: "local",
      reply:
        "Quando o empresário compara com ferramenta de R$ 99/mês ou acha caro, use a resposta da **diferença entre ferramenta crua e atendimento rodando**:\n\n> \"A ferramenta de R$ 99 entrega o painel vazio — você ou sua recepcionista ainda teriam que configurar fluxos, horários, travas de erro e dar manutenção. No meu serviço, eu entrego tudo configurado no seu negócio, testado com 8 cenários antes de ir ao ar e ajusto todo mês para você não perder tempo.\"\n\n**Próximo passo (10 min):** Para primeiro cliente pequeno, comece com implantação entre **R$ 900 e R$ 1.500** + mensalidade de **R$ 350 a R$ 450/mês**, deixando os custos de API/WhatsApp transparentes.",
    };
  }

  if (q.includes("clínica") || q.includes("clinica") || q.includes("lgpd") || q.includes("saúde")) {
    return {
      provider: "local",
      reply:
        "Para **Clínicas e Estética**, sua maior vantagem de confiança é mostrar cuidado com a **LGPD** antes mesmo do dono perguntar:\n\n1. **Regra clara:** O agente **somente** tira dúvidas administrativas (horário, endereço, convênios) e agenda avaliação — nunca sugere medicação nem pede exames.\n2. **Transbordo rápido:** Se o paciente citar dor ou urgência, o agente avisa que a recepção humana retorna com prioridade.\n3. **No contrato:** Deixe marcada a cláusula LGPD na aba **Propostas**.\n\n**Próximo passo (15 min):** Abra **Agentes → Clínicas e Estética** e teste a conversa simulada de dor no dente para mostrar ao vivo na reunião.",
    };
  }

  if (q.includes("medo") || q.includes("abordar") || q.includes("roteiro") || q.includes("whatsapp") || q.includes("bairro")) {
    return {
      provider: "local",
      reply:
        "Para destravar o medo de abordar pela primeira vez, **não tente vender na primeira mensagem**. Seu único objetivo hoje é uma conversa de escuta de 2 minutos:\n\n> \"Oi [Nome], tudo bem? Sou o Lucas aqui do bairro. Estou montando sistemas simples de atendimento no WhatsApp para negócios locais e queria entender uma coisa rápida: hoje vocês perdem muita mensagem de cliente fora do horário comercial ou conseguem responder tudo na hora?\"\n\nSe ele responder que acumula mensagem, você oferece mostrar um vídeo de 60 segundos.\n\n**Próximo passo (15 min):** Vá em **Primeira Venda → Lista dos 20**, escolha 1 negócio que você já conhece e envie essa mensagem agora.",
    };
  }

  if (q.includes("chatgpt") || q.includes("objeção") || q.includes("objecao") || q.includes("iniciante")) {
    return {
      provider: "local",
      reply:
        "Duas objeções super comuns — e como responder com calma e honestidade:\n\n- **\"Já uso ChatGPT\":** *\"O ChatGPT é ótimo para você usar manualmente, mas ele não responde seu cliente sozinho às 21h no WhatsApp nem reserva horário na sua agenda. O que eu monto coloca isso rodando no automático dentro do seu atendimento.\"*\n- **\"Você está começando agora?\":** *\"Estou construindo meus primeiros casos aqui no bairro — justamente por isso você tem meu acompanhamento direto, valor de entrada mais acessível e 7 dias de homologação com checklist de testes antes de rodar definitivo.\"*\n\n**Próximo passo:** Pratique essa resposta em **Primeira Venda → Reuniões → Simulador**.",
    };
  }

  return {
    provider: "local",
    reply: `${contextRef ? `Olhando seu contexto atual (**${contextRef}**), ` : ""}vamos manter simples dentro da sua **1 hora por dia**:\n\n1. **Foque em 1 único agente agora:** escolha entre *Clínicas/Estética*, *SDR para anunciantes* ou *Restaurante/Delivery*.\n2. **Mantenha a venda em paralelo:** toda noite faça **1 conversa curta de escuta** na sua **Lista dos 20 negócios do bairro**.\n3. **Antes de entregar:** valide os itens do **Checklist Pré-Entrega** e deixe claros os custos de WhatsApp acima de 1.000 mensagens grátis/mês.\n\nMe diga exatamente onde você travou (roteiro de abordagem, objeção do cliente, preço ou montagem do agente) que eu monto o passo a passo exato com você.`,
  };
}
