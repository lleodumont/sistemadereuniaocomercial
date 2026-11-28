'use client';

import { useState, useEffect, useMemo } from 'react';
import { Objection } from '@/types/sales';
import {
  getStoredObjections,
  saveSingleObjection,
  deleteStoredObjection,
  resetObjectionsToDefaults,
  detectObjectionsFromText,
  MatchResult
} from '@/lib/storage';
import {
  ShieldAlert,
  DollarSign,
  Users,
  Clock,
  Swords,
  ShieldCheck,
  HelpCircle,
  Zap,
  AlertTriangle,
  Trophy,
  Copy,
  Check,
  Plus,
  Search,
  Sparkles,
  RotateCcw,
  Edit3,
  Trash2,
  Tag,
  MessageSquare,
  ArrowRight,
  Filter,
  X,
  Volume2,
  ChevronDown
} from 'lucide-react';

type CategoryFilter = 'all' | 'price' | 'decision_maker' | 'timing' | 'competitor' | 'trust' | 'need';

const CATEGORY_MAP: Record<
  string,
  { label: string; icon: typeof DollarSign; color: string; badge: string }
> = {
  price: {
    label: 'Preço / Orçamento',
    icon: DollarSign,
    color: 'text-amber-400',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/20'
  },
  decision_maker: {
    label: 'Decisor / Sócio',
    icon: Users,
    color: 'text-blue-400',
    badge: 'bg-blue-500/10 text-blue-300 border-blue-500/20'
  },
  timing: {
    label: 'Timing / Urgência',
    icon: Clock,
    color: 'text-orange-400',
    badge: 'bg-orange-500/10 text-orange-300 border-orange-500/20'
  },
  competitor: {
    label: 'Concorrência',
    icon: Swords,
    color: 'text-rose-400',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/20'
  },
  trust: {
    label: 'Confiança / Garantia',
    icon: ShieldCheck,
    color: 'text-emerald-400',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
  },
  need: {
    label: 'Necessidade / Prioridade',
    icon: HelpCircle,
    color: 'text-purple-400',
    badge: 'bg-purple-500/10 text-purple-300 border-purple-500/20'
  }
};

export default function ObjecoesPage() {
  const [objections, setObjections] = useState<Objection[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick interactive tester simulator state
  const [testPhrase, setTestPhrase] = useState('');
  const [matchedResults, setMatchedResults] = useState<MatchResult[]>([]);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingObjection, setEditingObjection] = useState<Objection | null>(null);

  // Form inputs
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<Objection['category']>('price');
  const [formTriggers, setFormTriggers] = useState<string[]>([]);
  const [triggerInput, setTriggerInput] = useState('');
  const [formValidation, setFormValidation] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formTrap, setFormTrap] = useState('');
  const [formProTip, setFormProTip] = useState('');

  // Initial load
  useEffect(() => {
    const data = getStoredObjections();
    setObjections(data);
  }, []);

  // Realtime tester watcher
  useEffect(() => {
    if (testPhrase.trim().length >= 3) {
      const results = detectObjectionsFromText(testPhrase, objections);
      setMatchedResults(results);
    } else {
      setMatchedResults([]);
    }
  }, [testPhrase, objections]);

  const handleCopy = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleOpenCreateModal = () => {
    setEditingObjection(null);
    setFormTitle('');
    setFormCategory('price');
    setFormTriggers(['está caro', 'fora do orçamento']);
    setTriggerInput('');
    setFormValidation('');
    setFormQuestion('');
    setFormTrap('');
    setFormProTip('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (obj: Objection) => {
    setEditingObjection(obj);
    setFormTitle(obj.title);
    setFormCategory(obj.category);
    setFormTriggers([...obj.triggers]);
    setTriggerInput('');
    setFormValidation(obj.counterStrategy.validation);
    setFormQuestion(obj.counterStrategy.question);
    setFormTrap(obj.counterStrategy.trapToAvoid);
    setFormProTip(obj.counterStrategy.proTip);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Excluir a objeção "${title}"?`)) {
      const updated = deleteStoredObjection(id);
      setObjections(updated);
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Restaurar toda a matriz de objeções de fábrica?')) {
      const res = resetObjectionsToDefaults();
      setObjections(res);
      setTestPhrase('');
    }
  };

  const handleAddTrigger = () => {
    if (!triggerInput.trim()) return;
    const clean = triggerInput.trim().toLowerCase();
    if (!formTriggers.includes(clean)) {
      setFormTriggers([...formTriggers, clean]);
    }
    setTriggerInput('');
  };

  const handleRemoveTrigger = (tToRemove: string) => {
    setFormTriggers(formTriggers.filter((t) => t !== tToRemove));
  };

  const handleSaveObjection = () => {
    if (!formTitle.trim()) {
      alert('Informe o título da objeção.');
      return;
    }
    if (formTriggers.length === 0) {
      alert('Adicione pelo menos 1 frase ou palavra gatilho falada pelo lead.');
      return;
    }
    if (!formValidation.trim() || !formQuestion.trim()) {
      alert('Preencha pelo menos a Frase de Validação e a Pergunta de Reversão.');
      return;
    }

    const newObj: Objection = {
      id: editingObjection ? editingObjection.id : `obj-${Date.now()}`,
      title: formTitle.trim(),
      category: formCategory,
      triggers: formTriggers,
      counterStrategy: {
        validation: formValidation.trim(),
        question: formQuestion.trim(),
        trapToAvoid: formTrap.trim() || 'Evitar discutir e defender o produto sem validar a dor.',
        proTip: formProTip.trim() || 'Conduza a negociação com calma e faça perguntas abertas.'
      }
    };

    const updated = saveSingleObjection(newObj);
    setObjections(updated);
    setIsModalOpen(false);
  };

  // Filtered objections
  const filteredObjections = useMemo(() => {
    return objections.filter((obj) => {
      const matchesCategory =
        selectedCategory === 'all' ? true : obj.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        obj.title.toLowerCase().includes(q) ||
        obj.triggers.some((t) => t.toLowerCase().includes(q)) ||
        obj.counterStrategy.validation.toLowerCase().includes(q) ||
        obj.counterStrategy.question.toLowerCase().includes(q) ||
        obj.counterStrategy.proTip.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [objections, selectedCategory, searchQuery]);

  const categoriesCount = useMemo(() => {
    const counts: Record<string, number> = { all: objections.length };
    objections.forEach((o) => {
      counts[o.category] = (counts[o.category] || 0) + 1;
    });
    return counts;
  }, [objections]);

  const sampleLeadPhrases = [
    'Achei muito caro, está totalmente fora do meu orçamento agora',
    'Preciso levar isso para o meu sócio e diretoria avaliarem',
    'Gostei muito, mas vou pensar com calma e te respondo semana que vem',
    'Já usamos a ferramenta do concorrente e estamos satisfeitos',
    'Não tenho certeza se isso funciona para o meu nicho de mercado'
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                Playbook Antiobjeções
              </span>
              <span className="text-zinc-500 text-xs">•</span>
              <span className="text-zinc-400 text-xs">Desarme Psicológico em 4 Pilares</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-rose-500" />
              Matriz de Objeções Comerciais
            </h1>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
              Cadastre e gerencie as respostas para as maiores resistências dos prospects. A IA monitora o áudio da chamada e dispara a estratégia de contorno em tempo real.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetDefaults}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
              title="Restaurar matriz de fábrica"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restaurar Padrões</span>
            </button>

            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Objeção</span>
            </button>
          </div>
        </div>

        {/* SIMULADOR / TESTE RÁPIDO INTERATIVO (IA TRIGGER DETECTOR) */}
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-zinc-900 to-zinc-900 p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Sparkles className="w-4 h-4 animate-pulse text-indigo-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Simulador de Detecção por IA em Tempo Real
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 font-medium">
                    Copiloto Ativo
                  </span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Digite qualquer frase falada pelo lead para ver qual objeção o sistema detectaria e recomendaria ao closer:
                </p>
              </div>
            </div>

            {matchedResults.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 self-start sm:self-auto">
                <Zap className="w-3.5 h-3.5" />
                {matchedResults.length} objeção(ões) detectada(s)
              </span>
            )}
          </div>

          {/* Input field */}
          <div className="relative z-10">
            <div className="relative flex items-center">
              <MessageSquare className="w-4 h-4 text-zinc-500 absolute left-3.5" />
              <input
                type="text"
                value={testPhrase}
                onChange={(e) => setTestPhrase(e.target.value)}
                placeholder="Ex: 'O valor está muito alto para a gente agora...' ou clique em um exemplo abaixo"
                className="w-full bg-zinc-950/80 border border-zinc-700/80 rounded-xl pl-10 pr-24 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all shadow-inner"
              />
              {testPhrase && (
                <button
                  onClick={() => setTestPhrase('')}
                  className="absolute right-3 text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1 rounded bg-zinc-800"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Quick Sample chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              <span className="text-[11px] text-zinc-500 flex items-center gap-1 mr-1">
                <Volume2 className="w-3 h-3" /> Testar frases prontas:
              </span>
              {sampleLeadPhrases.map((phrase, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => setTestPhrase(phrase)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-850 hover:bg-zinc-800 border border-zinc-700/60 text-zinc-300 hover:text-white transition-colors text-left"
                >
                  &ldquo;{phrase.slice(0, 34)}...&rdquo;
                </button>
              ))}
            </div>
          </div>

          {/* Realtime detection output card */}
          {matchedResults.length > 0 && (
            <div className="mt-4 pt-4 border-t border-indigo-500/20 space-y-3 relative z-10">
              <div className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Nudge sugerido instantaneamente para a tela do closer:</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedResults.slice(0, 2).map((match, mIdx) => {
                  const obj = match.objection;
                  const cat = CATEGORY_MAP[obj.category] || CATEGORY_MAP.price;
                  return (
                    <div
                      key={mIdx}
                      className="bg-zinc-950/90 border border-indigo-500/40 rounded-xl p-4 space-y-3 shadow-lg"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cat.badge}`}
                          >
                            {cat.label}
                          </span>
                          <span className="text-xs font-bold text-white line-clamp-1">
                            {obj.title}
                          </span>
                        </div>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 shrink-0">
                          {match.score}% match
                        </span>
                      </div>

                      <div className="text-[11px] text-zinc-400">
                        Gatilho reconhecido:{' '}
                        <span className="text-indigo-300 font-semibold underline underline-offset-2">
                          &ldquo;{match.matchedTrigger}&rdquo;
                        </span>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-zinc-800/80 text-xs">
                        <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-lg p-2.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block mb-0.5">
                            Falar agora (Validação):
                          </span>
                          <p className="text-zinc-200 italic">&ldquo;{obj.counterStrategy.validation}&rdquo;</p>
                        </div>
                        <div className="bg-purple-950/30 border border-purple-500/20 rounded-lg p-2.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 block mb-0.5">
                            Pergunta de Desarme:
                          </span>
                          <p className="text-zinc-200 font-medium">
                            &ldquo;{obj.counterStrategy.question}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategory === 'all'
                  ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
              }`}
            >
              <span>Todas</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-800 text-zinc-300">
                {categoriesCount.all || 0}
              </span>
            </button>

            {Object.entries(CATEGORY_MAP).map(([key, info]) => {
              const Icon = info.icon;
              const isSelected = selectedCategory === key;
              const count = categoriesCount[key] || 0;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key as CategoryFilter)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{info.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-indigo-700 text-white' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por termo ou resposta..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-zinc-500 hover:text-zinc-300"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* OBJECTIONS CARDS GRID */}
        {filteredObjections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredObjections.map((obj) => {
              const cat = CATEGORY_MAP[obj.category] || CATEGORY_MAP.price;
              const Icon = cat.icon;

              return (
                <div
                  key={obj.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/80 hover:border-zinc-700 transition-all p-5 flex flex-col justify-between space-y-4 shadow-lg group"
                >
                  <div className="space-y-3">
                    {/* Header: Category Badge & Actions */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${cat.badge}`}
                        >
                          <Icon className="w-3 h-3" />
                          {cat.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEditModal(obj)}
                          className="p-1.5 text-zinc-400 hover:text-indigo-400 hover:bg-zinc-800 rounded-lg transition-colors"
                          title="Editar esta objeção"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(obj.id, obj.title)}
                          className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Excluir objeção"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Objection Title */}
                    <h3 className="text-base font-bold text-white group-hover:text-indigo-200 transition-colors">
                      &ldquo;{obj.title}&rdquo;
                    </h3>

                    {/* Verbal Triggers */}
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-zinc-500" /> Gatilhos falados pelo lead:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {obj.triggers.map((trig, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300"
                          >
                            &ldquo;{trig}&rdquo;
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 4 STRATEGIC PILLARS */}
                    <div className="space-y-3 pt-3 border-t border-zinc-800/80">
                      {/* Pillar 1: Empathetic Validation */}
                      <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-3 space-y-1 relative group/copy">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
                            <span>1.</span> Validação Empática
                          </span>
                          <button
                            onClick={() =>
                              handleCopy(obj.counterStrategy.validation, `${obj.id}-val`)
                            }
                            className="text-zinc-500 hover:text-blue-300 text-xs p-1"
                            title="Copiar frase"
                          >
                            {copiedKey === `${obj.id}-val` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-200 leading-relaxed italic">
                          &ldquo;{obj.counterStrategy.validation}&rdquo;
                        </p>
                      </div>

                      {/* Pillar 2: Reversal / Disarm Question */}
                      <div className="rounded-xl border border-purple-500/20 bg-purple-950/20 p-3 space-y-1 relative group/copy">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1">
                            <span>2.</span> Pergunta de Reversão / Desarme
                          </span>
                          <button
                            onClick={() =>
                              handleCopy(obj.counterStrategy.question, `${obj.id}-q`)
                            }
                            className="text-zinc-500 hover:text-purple-300 text-xs p-1"
                            title="Copiar pergunta"
                          >
                            {copiedKey === `${obj.id}-q` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-zinc-100 font-medium leading-relaxed">
                          &ldquo;{obj.counterStrategy.question}&rdquo;
                        </p>
                      </div>

                      {/* Pillar 3: Trap to Avoid */}
                      <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 p-3 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          <span>3.</span> Armadilha Crítica a Evitar
                        </span>
                        <p className="text-xs text-amber-200/90 leading-relaxed">
                          {obj.counterStrategy.trapToAvoid}
                        </p>
                      </div>

                      {/* Pillar 4: Closer Gold Pro Tip */}
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                          <Trophy className="w-3 h-3 text-emerald-400" />
                          <span>4.</span> Dica de Ouro do Closer
                        </span>
                        <p className="text-xs text-emerald-200/90 leading-relaxed font-normal">
                          {obj.counterStrategy.proTip}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{obj.triggers.length} variações monitoradas por IA</span>
                    <button
                      onClick={() => setTestPhrase(obj.triggers[0] || obj.title)}
                      className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                    >
                      <span>Simular disparo</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-3">
            <ShieldAlert className="w-12 h-12 text-zinc-600 mx-auto" />
            <h3 className="text-base font-semibold text-white">Nenhuma objeção encontrada</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Nenhuma objeção corresponde ao filtro ou busca selecionada. Tente limpar os filtros ou criar uma nova objeção.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-2 px-3.5 py-1.5 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg"
            >
              Limpar Filtros
            </button>
          </div>
        )}
      </main>

      {/* CREATE / EDIT OBJECTION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingObjection ? 'Editar Objeção Comercial' : 'Cadastrar Nova Objeção'}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Defina o gatilho falado pelo lead e os 4 pilares de contorno psicológico.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Título / Objeção Declarada *
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Ex: Está muito caro / Fora do orçamento"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Categoria *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Objection['category'])}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="price">Preço / Orçamento</option>
                    <option value="decision_maker">Decisor / Sócio</option>
                    <option value="timing">Timing / Urgência</option>
                    <option value="competitor">Concorrência</option>
                    <option value="trust">Confiança / Garantia</option>
                    <option value="need">Necessidade</option>
                  </select>
                </div>
              </div>

              {/* Verbal Triggers */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span>Gatilhos Verbais (O que o prospect diz na chamada) *</span>
                  <span className="text-[11px] text-zinc-500 font-normal">
                    {formTriggers.length} gatilhos cadastrados
                  </span>
                </label>

                <div className="flex flex-wrap gap-1.5 p-2 bg-zinc-950 border border-zinc-800 rounded-xl min-h-[46px]">
                  {formTriggers.map((trig, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 flex items-center gap-1.5"
                    >
                      &ldquo;{trig}&rdquo;
                      <button
                        type="button"
                        onClick={() => handleRemoveTrigger(trig)}
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1 flex-1 min-w-[200px]">
                    <input
                      type="text"
                      value={triggerInput}
                      onChange={(e) => setTriggerInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTrigger();
                        }
                      }}
                      placeholder="Adicionar frase gatilho e dar Enter..."
                      className="w-full bg-transparent border-none text-xs text-white placeholder-zinc-500 focus:outline-none px-2 py-1"
                    />
                    <button
                      type="button"
                      onClick={handleAddTrigger}
                      className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Pillars Form Fields */}
              <div className="space-y-4 pt-3 border-t border-zinc-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  Os 4 Pilares da Estratégia de Contorno
                </h4>

                {/* Pillar 1 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
                    <span>1.</span> Frase de Validação Empática *
                  </label>
                  <textarea
                    rows={2}
                    value={formValidation}
                    onChange={(e) => setFormValidation(e.target.value)}
                    placeholder="Valide o ponto de vista do lead sem dar a razão ao obstáculo. Ex: 'Entendo perfeitamente, investimento financeiro é um fator crítico...'"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                {/* Pillar 2 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                    <span>2.</span> Pergunta de Reversão / Desarme *
                  </label>
                  <textarea
                    rows={2}
                    value={formQuestion}
                    onChange={(e) => setFormQuestion(e.target.value)}
                    placeholder="Pergunta que isola a objeção ou quebra a premissa. Ex: 'Deixando o investimento de lado por um minuto: você acredita que nossa solução resolve sua dor?'"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                {/* Pillar 3 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>3.</span> Armadilha Crítica a Evitar
                  </label>
                  <input
                    type="text"
                    value={formTrap}
                    onChange={(e) => setFormTrap(e.target.value)}
                    placeholder="Ex: Dar desconto na hora sem pedir contrapartida ou começar a se justificar gaguejando..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Pillar 4 */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-emerald-400" />
                    <span>4.</span> Dica de Ouro do Closer
                  </label>
                  <textarea
                    rows={2}
                    value={formProTip}
                    onChange={(e) => setFormProTip(e.target.value)}
                    placeholder="Conselho tático de negociação de alto impacto. Ex: 'Isole a objeção de preço com a técnica do espelho...'"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-800 bg-zinc-950">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveObjection}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
              >
                Salvar Objeção
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
