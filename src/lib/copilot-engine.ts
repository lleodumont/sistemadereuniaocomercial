import { Framework, Objection, SpeechAnalysisResult } from '@/types/sales';

export const DEFAULT_FRAMEWORKS: Framework[] = [
  {
    id: 'spin',
    name: 'SPIN Selling',
    tagline: 'Situação, Problema, Implicação e Necessidade de Solução',
    description: 'Metodologia consultiva de alta conversão para vendas B2B complexas e tickets elevados.',
    isDefault: true,
    stages: [
      {
        id: 'spin_situacao',
        title: '1. Situação',
        description: 'Mapeamento do contexto operacional, ferramentas atuais e estrutura do cliente.',
        keyQuestions: [
          'Como funciona a operação comercial de vocês hoje?',
          'Quantas pessoas estão dedicadas a esse processo atualmente?',
          'Quais ferramentas ou sistemas vocês utilizam para gerenciar essa rotina?',
          'De onde vem a maior parte dos clientes que vocês atendem hoje?'
        ],
        checklistItems: [
          'Identificar estrutura da equipe atual',
          'Mapear ferramentas em uso',
          'Compreender rotina operacional diária',
          'Identificar canais de aquisição ativos'
        ],
        detectedTriggerKeywords: [
          'como funciona', 'atualmente', 'estrutura', 'processo hoje', 'quantas pessoas',
          'ferramentas', 'cenário', 'rotina', 'trabalhamos com', 'utilizamos', 'nosso time'
        ]
      },
      {
        id: 'spin_problema',
        title: '2. Problema',
        description: 'Identificação de dores, gargalos, atrasos e frustrações do dia a dia.',
        keyQuestions: [
          'O que mais te frustra no processo atual?',
          'Onde você sente que mais perde tempo ou dinheiro hoje?',
          'Qual a principal dificuldade da equipe em bater as metas?',
          'Já tentaram resolver esse gargalo de alguma forma antes?'
        ],
        checklistItems: [
          'Fazer o lead verbalizar a dor principal',
          'Descobrir gargalos na passagem de bastão',
          'Identificar insatisfação com soluções anteriores',
          'Confirmar quem mais sofre com esse problema'
        ],
        detectedTriggerKeywords: [
          'problema', 'gargalo', 'dificuldade', 'falha', 'atraso', 'perda', 'não conseguimos',
          'dor', 'trava', 'reclamando', 'ineficiente', 'desorganizado', 'complicado', 'perdemos tempo'
        ]
      },
      {
        id: 'spin_implicacao',
        title: '3. Implicação',
        description: 'Amplificação do impacto financeiro, operacional e emocional de não resolver a dor.',
        keyQuestions: [
          'Quanto você estima que a empresa perde por mês com esse gargalo?',
          'Se nada for feito nos próximos 6 meses, qual o impacto no faturamento e na equipe?',
          'Como essa dor afeta a sua rotina direta e a sua tranquilidade como líder?',
          'Isso tem atrasado outros planos estratégicos de expansão de vocês?'
        ],
        checklistItems: [
          'Tornar o custo da inação explícito e mensurável',
          'Conectar o problema ao faturamento e metas dos sócios',
          'Elevar o senso de urgência para ação imediata',
          'Destacar riscos futuros de continuar do mesmo jeito'
        ],
        detectedTriggerKeywords: [
          'quanto custa', 'prejuízo', 'consequência', 'impacto', 'risco', 'perder dinheiro',
          'estresse', 'custo', 'ineficiência', 'deixar na mesa', 'desgaste', 'inviável', 'afeta faturamento'
        ]
      },
      {
        id: 'spin_necessidade',
        title: '4. Necessidade de Solução',
        description: 'Construção da visão de futuro e apresentação da proposta personalizada.',
        keyQuestions: [
          'Se eliminarmos esse gargalo em 30 dias, como isso impactaria seu resultado no fim do trimestre?',
          'Qual seria o impacto de liberar 15 horas semanais do seu time comercial?',
          'Faz sentido estruturarmos essa implementação a partir da próxima semana?',
          'O que precisa acontecer para batermos o martelo hoje?'
        ],
        checklistItems: [
          'Validar critérios de sucesso definidos pelo próprio lead',
          'Apresentar proposta de valor diretamente ligada às dores',
          'Alinhar investimento e prazo de implementação',
          'Conduzir para fechamento e assinatura'
        ],
        detectedTriggerKeywords: [
          'ideal seria', 'solução', 'resolver', 'se tivéssemos', 'ajudaria muito', 'proposta',
          'contratar', 'preço', 'fechar', 'investimento', 'começar', 'implementação', 'fechamento', 'contrato'
        ]
      }
    ]
  },
  {
    id: 'meddic',
    name: 'MEDDPICC',
    tagline: 'Métricas, Decisores, Critérios e Processo de Decisão',
    description: 'Framework rigoroso para vendas enterprise com múltiplos tomadores de decisão.',
    isDefault: false,
    stages: [
      {
        id: 'meddic_metrics',
        title: '1. Métricas & Dor (M & I)',
        description: 'Quantificação do ROI esperado e identificação da dor central.',
        keyQuestions: [
          'Qual indicador-chave a diretoria quer ver mudar até o final do ano?',
          'Qual é o valor financeiro direto associado a essa melhoria?'
        ],
        checklistItems: ['Métrica principal definida', 'Meta quantificável estabelecida'],
        detectedTriggerKeywords: ['métrica', 'roi', 'kpi', 'meta', 'porcentagem', 'resultado financeiro']
      },
      {
        id: 'meddic_buyer',
        title: '2. Comprador Econômico & Campeão (E & C)',
        description: 'Mapeamento de quem assina o cheque e quem defende a solução internamente.',
        keyQuestions: [
          'Quem tem a palavra final sobre o orçamento dessa iniciativa?',
          'Como você e eu podemos apresentar isso juntos para o conselho?'
        ],
        checklistItems: ['Comprador econômico identificado', 'Campeão interno mobilizado'],
        detectedTriggerKeywords: ['sócio', 'diretor', 'financeiro', 'aprovação', 'board', 'conselho', 'campeão']
      },
      {
        id: 'meddic_criteria',
        title: '3. Critérios & Processo de Decisão (D & P)',
        description: 'Mapeamento técnico e etapas burocráticas de contratação.',
        keyQuestions: [
          'Quais são os 3 critérios mandatórios para homologação do fornecedor?',
          'Quais etapas jurídicas e financeiras precisamos cumprir para assinatura?'
        ],
        checklistItems: ['Critérios técnicos listados', 'Fluxo de aprovação mapeado'],
        detectedTriggerKeywords: ['critérios', 'jurídico', 'compliance', 'etapas', 'homologação', 'contrato']
      },
      {
        id: 'meddic_close',
        title: '4. Fechamento & Cronograma (Close)',
        description: 'Definição da data limite para início e assinatura de contrato.',
        keyQuestions: [
          'Para começarmos a rodar dia 1º, precisamos do contrato assinado até sexta. Conseguimos viabilizar?',
          'Há algum impeditivo para submeter a minuta ao jurídico hoje?'
        ],
        checklistItems: ['Cronograma de implementação aceito', 'Minuta enviada'],
        detectedTriggerKeywords: ['data de início', 'assinar', 'minuta', 'fechar', 'vamos começar']
      }
    ]
  }
];

export const DEFAULT_OBJECTIONS: Objection[] = [
  {
    id: 'obj_price',
    title: 'Preço / Acima do Orçamento',
    category: 'price',
    triggers: [
      'está caro',
      'muito caro',
      'acima do orçamento',
      'acima do nosso orçamento',
      'não tenho verba',
      'sem orçamento',
      'fora do budget',
      'preço alto',
      'investimento alto',
      'muito salgado',
      'reduzir o valor',
      'tem desconto',
      'desconto',
      'pesado pro bolso',
      'não cabe no caixa'
    ],
    counterStrategy: {
      validation: 'Entendo perfeitamente. Quando olhamos o valor financeiro isolado, qualquer investimento estratégico causa esse impacto inicial.',
      question: 'Se deixarmos a questão do investimento financeiro de lado por 2 minutos: a solução que apresentei atende 100% à necessidade que você me descreveu?',
      trapToAvoid: 'NUNCA dê desconto imediato sem pedir uma contrapartida firme (ex: assinatura hoje ou prazo anual). Desconto fácil destrói o valor percebido.',
      proTip: 'Isole a objeção: pergunte se além do valor há mais alguma barreira impedindo o início da parceria.'
    }
  },
  {
    id: 'obj_timing',
    title: 'Timing / Deixar para Depois',
    category: 'timing',
    triggers: [
      'não é o momento',
      'não é o momento agora',
      'deixa para o próximo mês',
      'deixa pro ano que vem',
      'vamos ver mais pra frente',
      'agora está muito corrido',
      'estamos sem tempo',
      'vamos esperar passar essa fase',
      'preciso pensar',
      'vou pensar com calma',
      'dar uma pensada',
      'me liga depois'
    ],
    counterStrategy: {
      validation: 'Compreendo perfeitamente, tempo e prioridade em uma empresa são sagrados e ninguém quer iniciar algo na hora errada.',
      question: 'Geralmente, quando um cliente me diz que precisa pensar, é porque ficou alguma dúvida sobre a entrega ou sobre o retorno do investimento. Qual dos dois te deixou com o pé atrás?',
      trapToAvoid: 'NUNCA responda apenas "tudo bem, te ligo mês que vem". Reunião adiada sem data e critério vira lead perdido e frio.',
      proTip: 'Mostre o custo da inação: calcule quanto ele continuará perdendo todos os meses mantendo a operação com o gargalo atual.'
    }
  },
  {
    id: 'obj_decision_maker',
    title: 'Decisor Ausente / Alinhar com Sócio ou Esposa',
    category: 'decision_maker',
    triggers: [
      'preciso falar com meu sócio',
      'preciso alinhar isso com meu sócio',
      'alinhar com meu sócio na semana que vem',
      'falar com a diretoria',
      'passar pro financeiro',
      'conversar com o board',
      'minha equipe precisa aprovar',
      'não decido sozinho',
      'preciso validar internamente',
      'preciso consultar o financeiro',
      'conversar com a esposa',
      'conversar com minha esposa',
      'falar com a esposa',
      'falar com minha esposa',
      'ver com a esposa',
      'ver com minha esposa',
      'minha esposa',
      'esposa concorda',
      'esposa precisa aprovar',
      'meu marido',
      'falar com meu marido',
      'conversar com meu marido',
      'ver com meu marido',
      'alinhar com a patroa',
      'ver com a patroa',
      'decisão com a esposa',
      'decisão em casal'
    ],
    counterStrategy: {
      validation: 'Faz total sentido. Decisões importantes e investimentos estratégicos realmente precisam de alinhamento com quem compartilha os passos e a vida com você.',
      question: 'Se dependesse exclusivamente de você neste momento, nós iniciaríamos? E na sua visão, qual é o principal ponto que sua esposa/sócio vai querer ter certeza para dar o ok?',
      trapToAvoid: 'NUNCA desconsidere a opinião da esposa ou sócio tentando forçar o fechamento na hora. Também não deixe o lead tentar explicar a solução sozinho em casa sem os números e a clareza que você deu.',
      proTip: 'Proponha incluir a pessoa decisora: "Que tal fazermos uma rápida chamada de 10 minutos hoje ou amanhã com ela/ele junto, para eu tirar qualquer dúvida que restar direto com os dois?"'
    }
  },
  {
    id: 'obj_email_proposal',
    title: 'Manda por E-mail / Enviar Material',
    category: 'timing',
    triggers: [
      'manda uma proposta por e-mail',
      'manda uma proposta por e-mail que eu dou uma olhada',
      'envia no meu e-mail',
      'manda por whatsapp que eu vejo',
      'me manda um pdf',
      'manda o material que eu dou uma olhada',
      'manda uma proposta comercial',
      'me manda uma apresentação'
    ],
    counterStrategy: {
      validation: 'Com certeza! Posso estruturar um resumo detalhado e formal para você avaliar com toda calma.',
      question: 'Nossas propostas são 100% customizadas para o objetivo do cliente. Quais são os 2 critérios indispensáveis que precisam constar no documento para você dar o ok imediato?',
      trapToAvoid: 'NUNCA envie proposta em PDF às cegas sem deixar uma reunião rápida de fechamento agendada na hora.',
      proTip: 'Amarre a entrega: "Vou gerar a proposta personalizada e já reservamos 10 minutos amanhã às 15h só para eu te explicar os cenários numéricos. Fica bom pra você?"'
    }
  },
  {
    id: 'obj_need',
    title: 'Necessidade / Já Fazemos Interno',
    category: 'need',
    triggers: [
      'já fazemos isso internamente',
      'já temos equipe interna',
      'temos uma equipe interna',
      'uma equipe interna',
      'equipe interna',
      'temos equipe própria',
      'equipe própria',
      'a gente mesmo resolve',
      'não vejo necessidade agora',
      'já damos conta disso',
      'estamos satisfeitos como está',
      'não precisamos de ajuda externa',
      'terceirizar'
    ],
    counterStrategy: {
      validation: 'Excelente saber disso! O fato de vocês já terem essa iniciativa interna comprova que essa área é uma prioridade estratégica do negócio.',
      question: 'Hoje a sua equipe interna consegue entregar essa demanda na velocidade que o mercado exige sem sacrificar outras prioridades da empresa?',
      trapToAvoid: 'NUNCA critique ou diminua o time interno do cliente. Posicione a sua solução como um turbo multiplicador de força deles.',
      proTip: 'Foque no custo de oportunidade: mostre que enquanto o time dele cuida do operacional básico, a concorrência avança com especialistas.'
    }
  },
  {
    id: 'obj_competitor',
    title: 'Concorrência / Cotando com Outro',
    category: 'competitor',
    triggers: [
      'já usamos a ferramenta',
      'estamos cotando com outro',
      'concorrente',
      'já recebemos proposta de outro',
      'tem outra empresa mais barata',
      'estamos avaliando outro fornecedor',
      'fechei quase com outra empresa',
      'estamos comparando opções'
    ],
    counterStrategy: {
      validation: 'Conheço bem os outros players do segmento, são profissionais sérios e prestam um bom trabalho de mercado.',
      question: 'O que te fez aceitar conversar comigo hoje, mesmo já avaliando ou utilizando essa outra opção? O que eles deixaram a desejar?',
      trapToAvoid: 'JAMAIS fale mal da concorrência. Isso soa inseguro e antiético. Destaque seus diferenciais de metodologia, suporte e acompanhamento.',
      proTip: 'Deixe o lead verbalizar a falha do concorrente: ele mesmo vai te dar o gatilho perfeito para o fechamento.'
    }
  },
  {
    id: 'obj_trust',
    title: 'Confiança / Não Conheço Vocês',
    category: 'trust',
    triggers: [
      'não conheço vocês',
      'nunca ouvi falar de vocês',
      'tem cases de clientes',
      'como vou saber se funciona',
      'qual a garantia',
      'e se não der certo',
      'tem referências',
      'vocês são novos no mercado'
    ],
    counterStrategy: {
      validation: 'Compreendo perfeitamente. No ambiente de negócios atual, cautela e checagem de referências são fundamentais antes de qualquer contratação.',
      question: 'Se eu te apresentar um case documentado de uma empresa exatamente do seu nicho e porte que gerou 3x de retorno em 60 dias, isso te traria a segurança que falta?',
      trapToAvoid: 'Não fique apenas em discursos abstratos de "somos os melhores". Mostre dados, métricas, contratos de SLA e depoimentos reais.',
      proTip: 'Ofereça contato direto com um cliente ativo ou um período de garantia de satisfação condicional aos marcos combinados.'
    }
  }
];

export const BUYING_SIGNALS = [
  { trigger: 'quanto custa para começar', label: 'Interesse em valor de entrada' },
  { trigger: 'qual o prazo de início', label: 'Interesse em cronograma de início' },
  { trigger: 'qual o prazo de implementação', label: 'Interesse em implementação' },
  { trigger: 'como funciona o pagamento', label: 'Interesse em formas de pagamento' },
  { trigger: 'gostei bastante', label: 'Validação explícita da solução' },
  { trigger: 'faz muito sentido', label: 'Alinhamento de proposta de valor' },
  { trigger: 'vamos fechar', label: 'Intenção direta de fechamento' },
  { trigger: 'manda o contrato', label: 'Pedido formal de contratação' },
  { trigger: 'quando podemos começar', label: 'Urgência de contratação' },
  { trigger: 'vocês emitem nota fiscal', label: 'Validação administrativa de compra' }
];

export const SAMPLE_LEAD_PHRASES = [
  {
    label: 'Preço Alto',
    text: 'Achei bem legal a apresentação, mas está bem acima do nosso orçamento agora.',
    category: 'price'
  },
  {
    label: 'Alinhar com Sócio',
    text: 'A proposta parece boa, mas preciso alinhar isso com meu sócio na semana que vem.',
    category: 'decision_maker'
  },
  {
    label: 'Manda por E-mail',
    text: 'Manda uma proposta por e-mail que eu dou uma olhada com calma e te aviso.',
    category: 'timing'
  },
  {
    label: 'Equipe Interna',
    text: 'Já temos uma equipe interna cuidando disso, então não sei se faz sentido terceirizar.',
    category: 'need'
  },
  {
    label: 'Cotando Concorrente',
    text: 'Estamos cotando com outro fornecedor que ofereceu um preço bem mais em conta.',
    category: 'competitor'
  },
  {
    label: 'Sinal de Compra!',
    text: 'Gostei muito da solução! Como funciona o pagamento e quando poderíamos começar?',
    category: 'buying_signal'
  },
  {
    label: 'Situação / Operação',
    text: 'Atualmente temos 4 pessoas no comercial usando planilhas manuais e perdemos muito lead.',
    category: 'situation'
  }
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Intelligent real-time analysis engine for live sales conversations.
 * Analyzes spoken speech to detect objections, stage transitions, buying signals,
 * and recommends the next best consultative question.
 */
export function analyzeSpeech(
  text: string,
  currentFrameworkId: string = 'spin',
  currentStageId: string = 'spin_situacao'
): SpeechAnalysisResult {
  const norm = normalizeText(text);
  const matchedKeywords: string[] = [];

  // 1. Detect Objections with exact phrase matching & semantic keyword roots
  let detectedObjection: Objection | undefined = undefined;
  let maxObjectionScore = 0;

  // Keyword roots for Brazilian Portuguese sales objections
  const OBJECTION_KEYWORD_MAP: Array<{ category: string; keywords: string[] }> = [
    {
      category: 'price',
      keywords: [
        'caro', 'salgado', 'orcamento', 'budget', 'desconto', 'preco', 'dinheiro',
        'verba', 'pesado', 'bolso', 'caixa', 'valor alto', 'custo alto', 'aperto'
      ]
    },
    {
      category: 'decision_maker',
      keywords: [
        'socio', 'socia', 'esposa', 'marido', 'conjuge', 'patroa', 'familia', 'parceiro', 'parceira', 'casal',
        'diretor', 'diretoria', 'conselho', 'board', 'financeiro',
        'aprovar', 'aprovacao', 'decidir sozinho', 'validar internamente', 'alinhar com'
      ]
    },
    {
      category: 'timing',
      keywords: [
        'depois', 'mais pra frente', 'proximo mes', 'ano que vem', 'trimestre',
        'pensar', 'corrido', 'sem tempo', 'esperar', 'momento', 'prioridade agora'
      ]
    },
    {
      category: 'email_proposal',
      keywords: [
        'email', 'proposta', 'whatsapp', 'zap', 'pdf', 'material', 'apresentacao'
      ]
    },
    {
      category: 'competitor',
      keywords: [
        'concorrente', 'outro fornecedor', 'outra empresa', 'outra solucao', 'ja usamos'
      ]
    },
    {
      category: 'trust',
      keywords: [
        'garantia', 'nao conheco', 'cases', 'referencia', 'seguranca', 'funciona mesmo'
      ]
    },
    {
      category: 'need',
      keywords: [
        'equipe interna', 'time interno', 'ja fazemos', 'terceirizar', 'nao precisamos'
      ]
    }
  ];

  // Pass 1: Detailed triggers
  for (const obj of DEFAULT_OBJECTIONS) {
    for (const trig of obj.triggers) {
      const normTrig = normalizeText(trig);
      if (norm.includes(normTrig)) {
        const score = normTrig.length * 2;
        if (score > maxObjectionScore) {
          maxObjectionScore = score;
          detectedObjection = obj;
          matchedKeywords.push(trig);
        }
      }
    }
  }

  // Pass 2: Fallback to keyword roots if no strict trigger matched
  if (!detectedObjection) {
    for (const mapping of OBJECTION_KEYWORD_MAP) {
      for (const kw of mapping.keywords) {
        if (norm.includes(kw)) {
          const matchedObj = DEFAULT_OBJECTIONS.find(
            (o) => o.category === mapping.category || o.id.includes(mapping.category)
          );
          if (matchedObj) {
            detectedObjection = matchedObj;
            matchedKeywords.push(kw);
            break;
          }
        }
      }
      if (detectedObjection) break;
    }
  }

  // 2. Detect Buying Signals
  let buyingSignalDetected: string | undefined = undefined;
  for (const bs of BUYING_SIGNALS) {
    const normSignal = normalizeText(bs.trigger);
    if (norm.includes(normSignal)) {
      buyingSignalDetected = bs.label;
      matchedKeywords.push(bs.trigger);
      break;
    }
  }

  // 3. Framework Progress / Stage Detection
  const framework = getFramework(currentFrameworkId);
  const stages = framework.stages;
  const currentStageIndex = stages.findIndex((s) => s.id === currentStageId);

  let isStageAdvanced = false;
  let nextStageId: string | undefined = undefined;
  let nextStageTitle: string | undefined = undefined;

  // Check if speech matches trigger keywords for subsequent stages
  for (let i = currentStageIndex + 1; i < stages.length; i++) {
    const candidateStage = stages[i];
    const triggerWords = candidateStage.detectedTriggerKeywords || [];

    for (const kw of triggerWords) {
      const normKw = normalizeText(kw);
      if (norm.includes(normKw)) {
        isStageAdvanced = true;
        nextStageId = candidateStage.id;
        nextStageTitle = candidateStage.title;
        matchedKeywords.push(kw);
        break;
      }
    }
    if (isStageAdvanced) break;
  }

  // 4. Recommended Question
  const activeStageId = nextStageId || currentStageId;
  const recommendedQuestion = getRecommendedQuestion(currentFrameworkId, activeStageId, text);

  // Confidence calculation
  const confidence = detectedObjection
    ? Math.min(0.98, 0.75 + maxObjectionScore * 0.015)
    : buyingSignalDetected
    ? 0.9
    : isStageAdvanced
    ? 0.85
    : 0.6;

  return {
    detectedObjection,
    isStageAdvanced,
    nextStageId,
    nextStageTitle,
    recommendedQuestion,
    buyingSignalDetected,
    confidence,
    matchedKeywords
  };
}

export function getFramework(id: string): Framework {
  return (
    DEFAULT_FRAMEWORKS.find((f) => f.id === id) ||
    DEFAULT_FRAMEWORKS[0]
  );
}

export function getAllFrameworks(): Framework[] {
  return DEFAULT_FRAMEWORKS;
}

export function getAllObjections(): Objection[] {
  return DEFAULT_OBJECTIONS;
}

export function getObjectionByCategory(category: string): Objection | undefined {
  return DEFAULT_OBJECTIONS.find((o) => o.category === category);
}

export function getRecommendedQuestion(
  frameworkId: string,
  stageId: string,
  contextSeed: string = ''
): string {
  const fw = getFramework(frameworkId);
  const stage = fw.stages.find((s) => s.id === stageId) || fw.stages[0];
  const questions = stage.keyQuestions;

  if (!questions || questions.length === 0) {
    return 'Qual é a maior prioridade da sua empresa hoje?';
  }

  // Deterministic or pseudo-random selection based on context length
  const index = Math.abs(contextSeed.length) % questions.length;
  return questions[index];
}

export function getSampleLeadPhrases() {
  return SAMPLE_LEAD_PHRASES;
}
