import { Framework, Objection, ScheduledRoom } from '@/types/sales';

export const INITIAL_FRAMEWORKS: Framework[] = [
  {
    id: 'spin-selling',
    name: 'SPIN Selling B2B',
    tagline: 'Framework consultivo clássico para vendas complexas de alto valor',
    description: 'Metodologia baseada na investigação profunda através de 4 etapas sequenciais: Situação, Problema, Implicação e Necessidade de Solução.',
    isDefault: true,
    stages: [
      {
        id: 'situacao',
        title: '1. Perguntas de Situação',
        description: 'Mapeie o cenário atual, ferramentas, time e operações do prospect sem sobrecarregá-lo com dados triviais.',
        keyQuestions: [
          'Como vocês gerenciam o processo de vendas e o fluxo de reuniões comerciais atualmente?',
          'Qual é o tamanho atual do time de closers e quantos atendimentos cada um faz por semana?',
          'Quais ferramentas, CRMs ou plataformas de vídeo vocês utilizam no dia a dia?'
        ],
        checklistItems: [
          'Identificar stack de ferramentas e CRM utilizado',
          'Mapear volume mensal de reuniões e tamanho da equipe',
          'Compreender o processo macro de vendas atual'
        ],
        detectedTriggerKeywords: ['hoje', 'atualmente', 'ferramenta', 'crm', 'processo', 'time', 'equipe', 'volume', 'estrutura']
      },
      {
        id: 'problema',
        title: '2. Perguntas de Problema',
        description: 'Identifique dores latentes, gargalos de conversão e insatisfações com os resultados atuais.',
        keyQuestions: [
          'Quais são os principais gargalos que impedem vocês de aumentarem a taxa de conversão das reuniões?',
          'Onde você sente que os closers mais perdem negócios ou travam diante das objeções dos clientes?',
          'Quão desafiador tem sido manter a consistência do discurso de vendas entre todos os vendedores?'
        ],
        checklistItems: [
          'Descobrir a dor prioritária que mais causa prejuízo ou frustração',
          'Confirmar que o lead reconhece a ineficiência do modelo atual',
          'Validar se a objeção recorrente é falta de preparo ou falha no processo'
        ],
        detectedTriggerKeywords: ['problema', 'dificuldade', 'gargalo', 'perda', 'trava', 'desafio', 'falha', 'inconsistência', 'frustração']
      },
      {
        id: 'implicacao',
        title: '3. Perguntas de Implicação',
        description: 'Amplifique a urgência ao conectar os problemas aos impactos financeiros, estresse operacional e metas não atingidas.',
        keyQuestions: [
          'Se esse índice de conversão continuar o mesmo nos próximos 6 meses, qual o impacto no faturamento e no CAC da empresa?',
          'Como essa perda de oportunidades em reuniões afeta a previsibilidade de caixa e o plano de expansão de vocês?',
          'Quanto dinheiro vocês estimam que deixam na mesa todo mês por falta de contorno imediato de objeções?'
        ],
        checklistItems: [
          'Quantificar financeiramente o custo da inação ou da perda de vendas',
          'Conectar a dor operacional ao estresse dos sócios e executivos',
          'Gerar senso visceral de urgência para resolver o problema agora'
        ],
        detectedTriggerKeywords: ['impacto', 'consequência', 'faturamento', 'prejuízo', 'cac', 'meta', 'risco', 'dinheiro na mesa', 'custo']
      },
      {
        id: 'necessidade',
        title: '4. Necessidade de Solução',
        description: 'Faça o lead verbalizar o valor e os benefícios concretos de resolver o problema com o SalesMeet AI.',
        keyQuestions: [
          'Se você pudesse colocar um copiloto de IA guiando o closer em tempo real em cada reunião, como isso mudaria sua taxa de fechamento?',
          'Como facilitaria a sua gestão ter a transcrição ao vivo e detecção instantânea das objeções do cliente?',
          'Faz sentido iniciarmos a implementação para que sua equipe já colha esse aumento de receita neste mês?'
        ],
        checklistItems: [
          'Fazer o prospect verbalizar explicitamente os ganhos com a solução',
          'Validar alinhamento sobre critérios de sucesso e retorno sobre o investimento',
          'Encaminhar para o fechamento ou envio da ordem de serviço'
        ],
        detectedTriggerKeywords: ['solução', 'benefício', 'retorno', 'aumento', 'fechamento', 'copiloto', 'conversão', 'implementar', 'começar']
      }
    ]
  },
  {
    id: 'high-ticket-closer',
    name: 'Roteiro High-Ticket Closer',
    tagline: 'Protocolo de alta autoridade para fechamento de contratos corporativos de alto valor',
    description: 'Condução estratégica para negócios de alto valor, focada em diagnóstico cirúrgico, quebra de status quo, ancoragem e compromisso irrestrito.',
    isDefault: false,
    stages: [
      {
        id: 'diagnostico',
        title: '1. Diagnóstico & Enquadramento',
        description: 'Estabeleça autoridade instantânea, alinhe as regras do jogo e filtre o compromisso do prospect.',
        keyQuestions: [
          'O objetivo desta chamada é entender seu modelo atual e ver se há alinhamento mútuo para implementarmos nossa solução. Podemos combinar assim?',
          'Qual foi o motivo determinante para você reservar esse horário comigo hoje?',
          'Qual é a meta concreta de faturamento ou novos clientes corporativos que vocês precisam atingir nos próximos 12 meses?'
        ],
        checklistItems: [
          'Definir enquadramento e tempo limite da reunião com autoridade',
          'Identificar a ambição e o objetivo numérico principal do cliente',
          'Qualificar se o interlocutor tem autonomia de decisão'
        ],
        detectedTriggerKeywords: ['combinar', 'motivo', 'objetivo', 'meta', 'faturamento', 'momento', 'alinhamento', 'autoridade']
      },
      {
        id: 'status-quo',
        title: '2. Quebra do Status Quo',
        description: 'Evidencie o abismo entre o estado atual e o estado desejado, demonstrando que os métodos antigos se esgotaram.',
        keyQuestions: [
          'Por que vocês ainda não conseguiram atingir esse resultado com a estrutura ou consultorias que já testaram?',
          'O que te faz crer que insistir nas mesmas táticas trará um resultado diferente neste trimestre?',
          'Qual é o custo real de manter sua operação funcionando exatamente do jeito que está hoje por mais um ano?'
        ],
        checklistItems: [
          'Desarmar justificativas automáticas e zonas de conforto',
          'Mostrar que a inércia é a decisão mais cara que ele pode tomar',
          'Fazer o lead admitir que precisa de uma nova metodologia externa'
        ],
        detectedTriggerKeywords: ['tentativa', 'estruturação', 'não conseguiu', 'estagnação', 'insistir', 'mesma coisa', 'custo de esperar']
      },
      {
        id: 'apresentacao',
        title: '3. Apresentação da Oferta Estratégica',
        description: 'Apresente a solução como o único veículo seguro para alcançar o resultado desejado, focando em transformação.',
        keyQuestions: [
          'Com base no seu cenário, estruturamos nossa entrega em 3 pilares estratégicos. Faz sentido essa lógica para o seu negócio?',
          'Você prefere que nossa equipe cuide do setup integral ou ter uma transição assistida para o seu time?'
        ],
        checklistItems: [
          'Conectar cada entrega às dores específicas reveladas no diagnóstico',
          'Apresentar provas sociais e números de clientes similares',
          'Obter micro-compromissos afirmativos em cada etapa'
        ],
        detectedTriggerKeywords: ['metodologia', 'oferta', 'pilares', 'entrega', 'cases', 'transformação', 'resultado', 'garantia']
      },
      {
        id: 'ancoragem',
        title: '4. Ancoragem de Valor & ROI',
        description: 'Demonstre a assimetria brutal entre o valor financeiro gerado e o investimento necessário antes de citar valores.',
        keyQuestions: [
          'Se essa solução trouxer apenas 2 novos contratos fechados por mês pelo seu time, quanto isso representa de margem líquida ao ano?',
          'Comparando com o custo de contratar mais dois executivos seniores e treinar por 6 meses, você concorda que o ROI é imediato?'
        ],
        checklistItems: [
          'Comparar o investimento com perdas evitadas e ganhos projetados',
          'Fazer o lead calcular ou confirmar o retorno financeiro com a própria voz',
          'Fixar a percepção de alto valor antes de abrir os números do contrato'
        ],
        detectedTriggerKeywords: ['investimento', 'retorno', 'roi', 'valor', 'margem', 'contratos', 'comparação', 'payback']
      },
      {
        id: 'fechamento',
        title: '5. Fechamento de Compromisso',
        description: 'Conduza ao fechamento direto e assertivo, eliminando hesitações e formalizando os passos imediatos.',
        keyQuestions: [
          'Temos clareza do caminho e do impacto no seu negócio. Qual é o melhor CNPJ para formalizarmos o contrato e iniciarmos o onboarding?',
          'Existe algum impedimento prático para darmos as mãos e começarmos a implementação agora?'
        ],
        checklistItems: [
          'Fazer o pedido de fechamento de forma clara e manter silêncio',
          'Coletar dados para formalização do contrato sem vacilar',
          'Agendar a sessão inaugural de onboarding'
        ],
        detectedTriggerKeywords: ['fechar', 'começar', 'contrato', 'onboarding', 'cnpj', 'início', 'formalizar', 'avanço']
      }
    ]
  }
];

export const INITIAL_OBJECTIONS: Objection[] = [
  {
    id: 'obj-preco',
    title: 'Preço / Orçamento ("Está muito caro / Fora do nosso orçamento")',
    category: 'price',
    triggers: [
      'está muito caro',
      'caro',
      'fora do orçamento',
      'acima do budget',
      'não temos verba',
      'muito dinheiro',
      'sem recursos no momento'
    ],
    counterStrategy: {
      validation: 'Entendo perfeitamente a preocupação com o investimento. Como executivo responsável pelas finanças, você precisa ter certeza absoluta de cada centavo alocado.',
      question: 'Posso te fazer uma pergunta transparente? Quando você diz que está caro, está comparando com o custo de continuar perdendo reuniões por falta de copiloto, ou comparando com alguma ferramenta simples que não entrega aumento real de taxa de conversão?',
      trapToAvoid: 'Jamais dê desconto imediato sem justificativa. Desconto rápido desvaloriza a solução e faz o cliente desconfiar da margem original.',
      proTip: 'Isole a questão financeira da técnica: "Se o valor estivesse 100% dentro do orçamento previsto, você começaria a implementação conosco agora?"'
    }
  },
  {
    id: 'obj-socio-comite',
    title: 'Sócio / Comitê de Decisão ("Preciso falar com meu sócio / diretoria")',
    category: 'decision_maker',
    triggers: [
      'preciso falar com meu sócio',
      'preciso ver com meus sócios',
      'comitê de decisão',
      'não decido sozinho',
      'preciso levar para a diretoria',
      'vou conversar com meu sócio',
      'preciso aprovar com o conselho',
      'conversar com a esposa',
      'conversar com minha esposa',
      'falar com a esposa',
      'minha esposa',
      'ver com minha esposa',
      'meu marido',
      'falar com meu marido'
    ],
    counterStrategy: {
      validation: 'Faz todo sentido. Decisões estratégicas que mexem com a meta comercial de uma empresa devem mesmo ser alinhadas entre os sócios.',
      question: 'Se dependesse exclusivamente da sua visão técnica e estratégica hoje, nós fecharíamos? E na sua visão, qual ponto você acredita que seu sócio terá maior dúvida ou resistência?',
      trapToAvoid: 'Nunca permita que o lead tente "vender" por você para o sócio sem o suporte adequado, pois ele não saberá contornar as dúvidas.',
      proTip: 'Proponha uma call executiva de 15 minutos com o sócio: "Vamos fazer uma chamada rápida de alinhamento com seu sócio amanhã, onde eu apresento os números e você avalia a reação dele junto comigo?"'
    }
  },
  {
    id: 'obj-timing',
    title: 'Timing / Adiar ("Agora não é o momento / Vamos falar no próximo trimestre")',
    category: 'timing',
    triggers: [
      'agora não é o momento',
      'vamos deixar para depois',
      'me procure mês que vem',
      'vamos ver no próximo trimestre',
      'final de ano',
      'estamos em reestruturação',
      'não é prioridade agora'
    ],
    counterStrategy: {
      validation: 'Compreendo que a agenda de vocês esteja concorrida e que gerenciar prioridades seja fundamental.',
      question: 'O que especificamente você acredita que vai mudar até o próximo trimestre que tornará esse problema mais simples de resolver ou menos prejudicial ao faturamento do que hoje?',
      trapToAvoid: 'Aceitar passivamente e marcar um follow-up vago para daqui a 60 dias sem um compromisso de valor.',
      proTip: 'Demonstre o custo invisível da inação: "A cada mês de espera mantendo a mesma taxa de conversão, vocês continuam deixando aproximadamente R$ 40 mil na mesa."'
    }
  },
  {
    id: 'obj-concorrencia',
    title: 'Concorrência ("Estamos avaliando outro concorrente / Já usamos outro")',
    category: 'competitor',
    triggers: [
      'já usamos outro sistema',
      'estamos falando com o concorrente',
      'estamos orçando com outra empresa',
      'temos uma solução parecida',
      'recebi uma proposta mais barata'
    ],
    counterStrategy: {
      validation: 'Eles são bastante conhecidos no mercado e é excelente que você esteja comparando opções sérias.',
      question: 'O que te motivou a abrir essa conversa conosco hoje mesmo conhecendo ou utilizando a solução deles? Qual lacuna crítica você sente que eles deixam aberta?',
      trapToAvoid: 'Criticar ou falar mal do concorrente diretamente. Isso soa antiprofissional e gera desconfiança.',
      proTip: 'Destaque o diferencial exclusivo do copiloto ativo em tempo real durante a chamada vs ferramentas passivas que só gravam áudio para análise tardia.'
    }
  },
  {
    id: 'obj-desconfianca',
    title: 'Desconfiança / Garantia ("Como sei que funciona no meu segmento?")',
    category: 'trust',
    triggers: [
      'meu segmento é muito específico',
      'não sei se funciona para nós',
      'já contratei algo parecido e não funcionou',
      'qual a garantia de resultado',
      'e se não der certo',
      'nossa venda é diferente'
    ],
    counterStrategy: {
      validation: 'É uma dúvida super legítima. Ninguém quer investir tempo e dinheiro em ferramentas que prometem mundos e fundos mas não funcionam na prática.',
      question: 'Se eu te mostrar casos práticos de empresas do seu exato porte que aumentaram em 34% a conversão no primeiro mês de uso, isso te daria o conforto para iniciarmos o piloto?',
      trapToAvoid: 'Fazer promessas milagrosas e desmedidas de retorno sem embasamento em dados ou cases.',
      proTip: 'Ofereça um marco de garantia condicional ou piloto assistido focado nos primeiros 30 dias com métricas de adoção acordadas.'
    }
  },
  {
    id: 'obj-proposta-email',
    title: 'Proposta por E-mail ("Me manda uma proposta em PDF que eu analiso")',
    category: 'need',
    triggers: [
      'me manda a proposta por email',
      'manda o pdf que eu vejo',
      'vou analisar com calma e te aviso',
      'manda no whatsapp que dou uma olhada',
      'pode me encaminhar a apresentação'
    ],
    counterStrategy: {
      validation: 'Certamente, nós temos uma proposta executiva completa e personalizada que posso te disponibilizar.',
      question: 'Como nossa proposta não é uma lista de preços genérica e sim um plano de implementação customizado para seu funil, qual é a principal informação que você precisa ver no documento para tomar sua decisão?',
      trapToAvoid: 'Encerrar a reunião e enviar um PDF frio para a caixa de entrada do lead, perdendo o controle do ciclo de venda.',
      proTip: 'Compartilhe a tela imediatamente e percorra os pontos vitais da proposta em 3 minutos ou agende na mesma hora a sessão de leitura conjunta de 10 minutos.'
    }
  }
];

export function generateSampleRooms(): ScheduledRoom[] {
  const now = new Date();

  const getDateWithOffset = (daysOffset: number, hours: number, minutes: number): string => {
    const target = new Date(now);
    target.setDate(target.getDate() + daysOffset);
    target.setHours(hours, minutes, 0, 0);
    return target.toISOString();
  };

  return [
    {
      id: 'sala-techcorp-spin',
      title: 'Diagnóstico Comercial & Apresentação Executiva',
      clientName: 'Carlos Eduardo Mendes',
      clientEmail: 'carlos.mendes@techcorpsolutions.com.br',
      companyName: 'TechCorp Solutions B2B',
      dealValue: 48000,
      scheduledAt: getDateWithOffset(0, 10, 0),
      durationMinutes: 45,
      status: 'scheduled',
      frameworkId: 'spin-selling',
      closerName: 'Leonardo Dumont',
      notes: 'Lead inbound qualificado pelo SDR. Diretor de Operações buscando reduzir ciclo de fechamento comercial de 45 para 18 dias.',
      createdAt: now.toISOString()
    },
    {
      id: 'sala-matos-highticket',
      title: 'Fechamento de Assessoria Estratégica & Expansão',
      clientName: 'Dr. Ricardo Matos',
      clientEmail: 'ricardo@matosadvocacia.com.br',
      companyName: 'Matos & Associados Direito Empresarial',
      dealValue: 75000,
      scheduledAt: getDateWithOffset(0, 14, 30),
      durationMinutes: 60,
      status: 'scheduled',
      frameworkId: 'high-ticket-closer',
      closerName: 'Leonardo Dumont',
      notes: 'Sócio de banca jurídica corporativa. Obcecado por posicionamento de alta autoridade, ROI comprovado e previsibilidade de clientes high-ticket.',
      createdAt: now.toISOString()
    },
    {
      id: 'sala-vortexti-spin',
      title: 'Alinhamento de Proposta & Validação de ROI',
      clientName: 'Mariana Alencar',
      clientEmail: 'mariana.alencar@vortexti.io',
      companyName: 'Vórtex Cloud Infrastructure',
      dealValue: 35000,
      scheduledAt: getDateWithOffset(0, 16, 30),
      durationMinutes: 45,
      status: 'scheduled',
      frameworkId: 'spin-selling',
      closerName: 'Leonardo Dumont',
      notes: 'Reunião decisória com a VP de Tecnologia para validar implementação técnica e integração com Salesforce.',
      createdAt: now.toISOString()
    },
    {
      id: 'sala-lumina-highticket',
      title: 'Kickoff Comercial Enterprise & Contrato Anual',
      clientName: 'Felipe Siqueira',
      clientEmail: 'felipe.siqueira@luminafin.com.br',
      companyName: 'Lumina Finanças Corporativas',
      dealValue: 120000,
      scheduledAt: getDateWithOffset(1, 11, 0),
      durationMinutes: 60,
      status: 'scheduled',
      frameworkId: 'high-ticket-closer',
      closerName: 'Leonardo Dumont',
      notes: 'Expansão da operação comercial para 4 novas praças regionais. Alto potencial de LTV recorrente.',
      createdAt: now.toISOString()
    }
  ];
}

export const INITIAL_ROOMS: ScheduledRoom[] = generateSampleRooms();
