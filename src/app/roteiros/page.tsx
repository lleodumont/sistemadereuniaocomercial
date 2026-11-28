'use client';

import { useState, useEffect } from 'react';
import { Framework, FrameworkStage } from '@/types/sales';
import {
  getStoredFrameworks,
  saveSingleFramework,
  deleteStoredFramework,
  resetFrameworksToDefaults
} from '@/lib/storage';
import {
  GitBranch,
  Plus,
  Edit3,
  Trash2,
  Copy,
  Check,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Layers,
  RotateCcw,
  Star,
  Tag,
  X,
  ChevronRight,
  Filter,
  ListChecks,
  Target,
  ArrowRight,
  Share2,
  FileQuestion,
  Info
} from 'lucide-react';

export default function RoteirosPage() {
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [selectedFrameworkId, setSelectedFrameworkId] = useState<string>('');
  const [activeView, setActiveView] = useState<'timeline' | 'funnel' | 'cards'>('timeline');
  const [selectedStageIndex, setSelectedStageIndex] = useState<number>(0);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Modal / Form state for Framework editing/creation
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFramework, setEditingFramework] = useState<Framework | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStages, setFormStages] = useState<FrameworkStage[]>([]);

  // Stage editing inside modal
  const [editingStageIdx, setEditingStageIdx] = useState<number | null>(null);

  // Temporary inputs for questions and checklist
  const [newQuestionInput, setNewQuestionInput] = useState('');
  const [newChecklistInput, setNewChecklistInput] = useState('');
  const [newKeywordInput, setNewKeywordInput] = useState('');

  // Load from storage on mount
  useEffect(() => {
    const data = getStoredFrameworks();
    setFrameworks(data);
    if (data.length > 0) {
      const defaultOne = data.find((f) => f.isDefault) || data[0];
      setSelectedFrameworkId(defaultOne.id);
    }
  }, []);

  const activeFramework =
    frameworks.find((f) => f.id === selectedFrameworkId) || frameworks[0] || null;

  const currentStage = activeFramework?.stages[selectedStageIndex] || activeFramework?.stages[0];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleOpenCreateModal = () => {
    setEditingFramework(null);
    setFormName('');
    setFormTagline('');
    setFormDescription('');
    setFormStages([
      {
        id: `stage-${Date.now()}-1`,
        title: '1. Rapport & Alinhamento',
        description: 'Conexão inicial e definição dos objetivos da reunião.',
        keyQuestions: ['Tudo bem? Temos 40 minutos hoje, esse tempo continua viável para você?'],
        checklistItems: ['Checar perfil do decisor', 'Alinhar expectativas'],
        detectedTriggerKeywords: ['tempo', 'reunião', 'objetivo']
      },
      {
        id: `stage-${Date.now()}-2`,
        title: '2. Diagnóstico & Dores',
        description: 'Mapeamento profundo do problema e do impacto financeiro.',
        keyQuestions: ['Qual o maior gargalo operacional que impede seu time de crescer hoje?'],
        checklistItems: ['Identificar dor explícita', 'Mapear custo da inação'],
        detectedTriggerKeywords: ['dificuldade', 'gargalo', 'custo']
      },
      {
        id: `stage-${Date.now()}-3`,
        title: '3. Demonstração & Fechamento',
        description: 'Apresentação da solução sob medida e formalização da parceria.',
        keyQuestions: ['Faz sentido como essa solução resolve sua dor? Podemos formalizar o onboarding?'],
        checklistItems: ['Apresentar ROI e prazos', 'Eliminar objeções residuais'],
        detectedTriggerKeywords: ['proposta', 'investimento', 'contrato']
      }
    ]);
    setEditingStageIdx(0);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (fw: Framework) => {
    setEditingFramework(fw);
    setFormName(fw.name);
    setFormTagline(fw.tagline);
    setFormDescription(fw.description);
    setFormStages(JSON.parse(JSON.stringify(fw.stages)));
    setEditingStageIdx(0);
    setIsModalOpen(true);
  };

  const handleDeleteFramework = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja excluir o framework "${name}"?`)) {
      const updated = deleteStoredFramework(id);
      setFrameworks(updated);
      if (selectedFrameworkId === id && updated.length > 0) {
        setSelectedFrameworkId(updated[0].id);
        setSelectedStageIndex(0);
      }
    }
  };

  const handleSetDefault = (fw: Framework) => {
    const updated = frameworks.map((item) => ({
      ...item,
      isDefault: item.id === fw.id
    }));
    updated.forEach((item) => saveSingleFramework(item));
    setFrameworks(updated);
  };

  const handleResetDefaults = () => {
    if (confirm('Deseja restaurar todos os frameworks originais de fábrica?')) {
      const res = resetFrameworksToDefaults();
      setFrameworks(res);
      setSelectedFrameworkId(res[0]?.id || '');
      setSelectedStageIndex(0);
    }
  };

  const handleSaveFramework = () => {
    if (!formName.trim()) {
      alert('Por favor, informe o nome do framework.');
      return;
    }
    if (formStages.length === 0) {
      alert('Adicione pelo menos 1 etapa ao framework.');
      return;
    }

    const newFw: Framework = {
      id: editingFramework ? editingFramework.id : `fw-${Date.now()}`,
      name: formName.trim(),
      tagline: formTagline.trim() || 'Framework consultivo de vendas',
      description: formDescription.trim() || 'Estrutura estratégica de condução comercial.',
      stages: formStages,
      isDefault: editingFramework ? editingFramework.isDefault : frameworks.length === 0
    };

    const updated = saveSingleFramework(newFw);
    setFrameworks(updated);
    setSelectedFrameworkId(newFw.id);
    setIsModalOpen(false);
  };

  // Stage editing functions within modal
  const handleAddStage = () => {
    const newIdx = formStages.length + 1;
    const newStg: FrameworkStage = {
      id: `stage-${Date.now()}-${newIdx}`,
      title: `${newIdx}. Nova Etapa Comercial`,
      description: 'Descrição do objetivo primordial desta etapa.',
      keyQuestions: ['Pergunta investigativa obrigatória para o closer'],
      checklistItems: ['Ação mandatória antes de avançar para a próxima fase'],
      detectedTriggerKeywords: ['gatilho']
    };
    setFormStages([...formStages, newStg]);
    setEditingStageIdx(formStages.length);
  };

  const handleRemoveStage = (idxToRemove: number) => {
    if (formStages.length <= 1) {
      alert('O framework deve ter pelo menos uma etapa.');
      return;
    }
    const updated = formStages.filter((_, idx) => idx !== idxToRemove);
    setFormStages(updated);
    if (editingStageIdx === idxToRemove) {
      setEditingStageIdx(Math.max(0, idxToRemove - 1));
    } else if (editingStageIdx !== null && editingStageIdx > idxToRemove) {
      setEditingStageIdx(editingStageIdx - 1);
    }
  };

  const handleMoveStage = (fromIdx: number, direction: 'up' | 'down') => {
    const toIdx = direction === 'up' ? fromIdx - 1 : fromIdx + 1;
    if (toIdx < 0 || toIdx >= formStages.length) return;
    const copy = [...formStages];
    const temp = copy[fromIdx];
    copy[fromIdx] = copy[toIdx];
    copy[toIdx] = temp;
    setFormStages(copy);
    setEditingStageIdx(toIdx);
  };

  // Add question to active editing stage
  const handleAddQuestionToStage = () => {
    if (editingStageIdx === null || !newQuestionInput.trim()) return;
    const copy = [...formStages];
    copy[editingStageIdx].keyQuestions.push(newQuestionInput.trim());
    setFormStages(copy);
    setNewQuestionInput('');
  };

  const handleRemoveQuestionFromStage = (qIdx: number) => {
    if (editingStageIdx === null) return;
    const copy = [...formStages];
    copy[editingStageIdx].keyQuestions = copy[editingStageIdx].keyQuestions.filter(
      (_, i) => i !== qIdx
    );
    setFormStages(copy);
  };

  // Add checklist item to active editing stage
  const handleAddChecklistToStage = () => {
    if (editingStageIdx === null || !newChecklistInput.trim()) return;
    const copy = [...formStages];
    copy[editingStageIdx].checklistItems.push(newChecklistInput.trim());
    setFormStages(copy);
    setNewChecklistInput('');
  };

  const handleRemoveChecklistFromStage = (cIdx: number) => {
    if (editingStageIdx === null) return;
    const copy = [...formStages];
    copy[editingStageIdx].checklistItems = copy[editingStageIdx].checklistItems.filter(
      (_, i) => i !== cIdx
    );
    setFormStages(copy);
  };

  // Add trigger keyword
  const handleAddKeywordToStage = () => {
    if (editingStageIdx === null || !newKeywordInput.trim()) return;
    const copy = [...formStages];
    const keywords = copy[editingStageIdx].detectedTriggerKeywords || [];
    copy[editingStageIdx].detectedTriggerKeywords = [...keywords, newKeywordInput.trim().toLowerCase()];
    setFormStages(copy);
    setNewKeywordInput('');
  };

  const handleRemoveKeywordFromStage = (kwIdx: number) => {
    if (editingStageIdx === null) return;
    const copy = [...formStages];
    if (copy[editingStageIdx].detectedTriggerKeywords) {
      copy[editingStageIdx].detectedTriggerKeywords = copy[
        editingStageIdx
      ].detectedTriggerKeywords!.filter((_, i) => i !== kwIdx);
      setFormStages(copy);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Playbooks de Vendas B2B
              </span>
              <span className="text-zinc-500 text-xs">•</span>
              <span className="text-zinc-400 text-xs">SalesMeet Copilot</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <GitBranch className="w-8 h-8 text-indigo-400" />
              Roteiros & Frameworks Comerciais
            </h1>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
              Configure as etapas, perguntas-chave mandatárias e checklists de execução que guiam o closer em tempo real durante as reuniões com leads.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetDefaults}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
              title="Restaurar roteiros de fábrica"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restaurar Padrões</span>
            </button>

            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Roteiro</span>
            </button>
          </div>
        </div>

        {/* Framework Selector & Quick Info */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Framework List Sidebar */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-400 px-1">
              <span>Metodologias Cadastradas</span>
              <span className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full text-[10px]">
                {frameworks.length}
              </span>
            </div>

            <div className="space-y-2">
              {frameworks.map((fw) => {
                const isSelected = fw.id === selectedFrameworkId;
                return (
                  <div
                    key={fw.id}
                    onClick={() => {
                      setSelectedFrameworkId(fw.id);
                      setSelectedStageIndex(0);
                    }}
                    className={`cursor-pointer rounded-xl p-3.5 border transition-all text-left relative group ${
                      isSelected
                        ? 'bg-zinc-900 border-indigo-500/60 shadow-lg shadow-indigo-950/40 ring-1 ring-indigo-500/30'
                        : 'bg-zinc-900/50 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 pr-6">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3
                            className={`text-sm font-bold ${
                              isSelected ? 'text-white' : 'text-zinc-200'
                            }`}
                          >
                            {fw.name}
                          </h3>
                          {fw.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              <Star className="w-2.5 h-2.5 fill-amber-300" />
                              Padrão
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-1">{fw.tagline}</p>
                      </div>

                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-indigo-400 translate-x-0.5' : 'text-zinc-600'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-zinc-800/60 text-[11px] text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Layers className="w-3 h-3 text-zinc-400" />
                        {fw.stages.length} etapas
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-zinc-400">
                        {fw.stages.reduce((acc, s) => acc + s.keyQuestions.length, 0)} perguntas
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Framework Details Area */}
          <div className="lg:col-span-3 space-y-6">
            {activeFramework ? (
              <>
                {/* Framework Hero Banner */}
                <div className="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-indigo-950/30 p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 relative z-10">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">
                          Roteiro Ativo
                        </span>
                        {activeFramework.isDefault && (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-300" /> Roteiro Oficial
                          </span>
                        )}
                      </div>

                      <h2 className="text-2xl font-bold text-white tracking-tight">
                        {activeFramework.name}
                      </h2>
                      <p className="text-indigo-200/90 text-sm font-medium">{activeFramework.tagline}</p>
                      <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                        {activeFramework.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!activeFramework.isDefault && (
                        <button
                          onClick={() => handleSetDefault(activeFramework)}
                          className="px-3 py-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors flex items-center gap-1.5"
                          title="Tornar este o roteiro padrão da equipe"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Definir Padrão</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleOpenEditModal(activeFramework)}
                        className="px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Editar</span>
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteFramework(activeFramework.id, activeFramework.name)
                        }
                        className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 rounded-lg transition-colors"
                        title="Excluir este roteiro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* View Switcher Tabs */}
                  <div className="flex items-center justify-between gap-4 mt-6 pt-5 border-t border-zinc-800/80">
                    <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                      <button
                        onClick={() => setActiveView('timeline')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          activeView === 'timeline'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        <span>Linha do Tempo</span>
                      </button>
                      <button
                        onClick={() => setActiveView('funnel')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          activeView === 'funnel'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <Filter className="w-3.5 h-3.5" />
                        <span>Funil de Conversão</span>
                      </button>
                      <button
                        onClick={() => setActiveView('cards')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          activeView === 'cards'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Grade Completa</span>
                      </button>
                    </div>

                    <div className="text-xs text-zinc-400 hidden sm:flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{activeFramework.stages.length} etapas estratégicas</span>
                    </div>
                  </div>
                </div>

                {/* VIEW 1: TIMELINE INTERATIVA */}
                {activeView === 'timeline' && (
                  <div className="space-y-6">
                    {/* Stage selector bar */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
                      {activeFramework.stages.map((stg, idx) => {
                        const isCurrent = idx === selectedStageIndex;
                        return (
                          <button
                            key={stg.id || idx}
                            onClick={() => setSelectedStageIndex(idx)}
                            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all ${
                              isCurrent
                                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-850 hover:text-zinc-200'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                                isCurrent ? 'bg-white/20 text-white' : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span>{stg.title.replace(/^\d+\.\s*/, '')}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Detailed Stage Card Focus */}
                    {currentStage && (
                      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 space-y-6 shadow-xl relative">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
                          <div>
                            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                              Etapa {selectedStageIndex + 1} de {activeFramework.stages.length}
                            </span>
                            <h3 className="text-xl font-bold text-white mt-0.5">
                              {currentStage.title}
                            </h3>
                            <p className="text-zinc-400 text-sm mt-1">{currentStage.description}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            {selectedStageIndex > 0 && (
                              <button
                                onClick={() => setSelectedStageIndex(selectedStageIndex - 1)}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                              >
                                Anterior
                              </button>
                            )}
                            {selectedStageIndex < activeFramework.stages.length - 1 && (
                              <button
                                onClick={() => setSelectedStageIndex(selectedStageIndex + 1)}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1"
                              >
                                <span>Próxima</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Content Grid: Questions & Checklist */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Mandatory Questions Column */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                              <span className="flex items-center gap-1.5 text-indigo-400">
                                <HelpCircle className="w-4 h-4" />
                                Perguntas-Chave Mandatórias
                              </span>
                              <span className="text-zinc-500">
                                {currentStage.keyQuestions.length} perguntas
                              </span>
                            </div>

                            <div className="space-y-2.5">
                              {currentStage.keyQuestions.map((q, qIdx) => (
                                <div
                                  key={qIdx}
                                  className="group rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5 hover:border-zinc-700 transition-all text-xs sm:text-sm text-zinc-200 leading-relaxed flex items-start justify-between gap-3"
                                >
                                  <div className="flex items-start gap-2.5">
                                    <span className="font-mono text-indigo-400 text-xs font-bold mt-0.5">
                                      P{qIdx + 1}
                                    </span>
                                    <span>&ldquo;{q}&rdquo;</span>
                                  </div>
                                  <button
                                    onClick={() => handleCopy(q)}
                                    className="text-zinc-500 hover:text-indigo-400 p-1 rounded transition-colors shrink-0"
                                    title="Copiar pergunta para área de transferência"
                                  >
                                    {copiedText === q ? (
                                      <Check className="w-4 h-4 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-4 h-4" />
                                    )}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Execution Checklist Column */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                              <span className="flex items-center gap-1.5 text-emerald-400">
                                <ListChecks className="w-4 h-4" />
                                Checklist de Execução do Closer
                              </span>
                              <span className="text-zinc-500">
                                {currentStage.checklistItems.length} itens
                              </span>
                            </div>

                            <div className="space-y-2.5">
                              {currentStage.checklistItems.map((chk, cIdx) => (
                                <div
                                  key={cIdx}
                                  className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3 hover:border-zinc-700 transition-all text-xs sm:text-sm text-zinc-300 flex items-start gap-2.5"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400/80 mt-0.5 shrink-0" />
                                  <span>{chk}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Trigger Keywords for AI Detection */}
                        {currentStage.detectedTriggerKeywords &&
                          currentStage.detectedTriggerKeywords.length > 0 && (
                            <div className="pt-4 border-t border-zinc-800/80">
                              <div className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5 mb-2">
                                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                                <span>Gatilhos Verbais Mapeados para Avanço de Etapa por IA:</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {currentStage.detectedTriggerKeywords.map((kw, kwIdx) => (
                                  <span
                                    key={kwIdx}
                                    className="px-2 py-0.5 rounded-md bg-zinc-800/80 text-zinc-300 text-xs border border-zinc-700/60 flex items-center gap-1"
                                  >
                                    <Tag className="w-2.5 h-2.5 text-zinc-500" />
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                )}

                {/* VIEW 2: FUNIL VISUAL DE VENDAS */}
                {activeView === 'funnel' && (
                  <div className="space-y-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                      <div className="text-center max-w-lg mx-auto mb-8">
                        <h3 className="text-base font-bold text-white">Funil de Condução Comercial</h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          Representação visual da progressão do lead, desde a conexão inicial até o fechamento contratual.
                        </p>
                      </div>

                      <div className="flex flex-col items-center space-y-3 max-w-3xl mx-auto">
                        {activeFramework.stages.map((stg, idx) => {
                          const widthPercentages = [100, 92, 84, 76, 68, 60, 52];
                          const width = widthPercentages[idx] || Math.max(45, 100 - idx * 8);

                          return (
                            <div
                              key={stg.id || idx}
                              style={{ width: `${width}%` }}
                              onClick={() => {
                                setSelectedStageIndex(idx);
                                setActiveView('timeline');
                              }}
                              className="group cursor-pointer rounded-xl p-3.5 border border-indigo-500/30 bg-gradient-to-r from-zinc-900 via-zinc-850 to-indigo-950/40 hover:from-indigo-900/40 hover:to-purple-900/40 hover:border-indigo-400 transition-all shadow-md flex items-center justify-between text-left"
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                                  {idx + 1}
                                </span>
                                <div>
                                  <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-200 transition-colors">
                                    {stg.title}
                                  </h4>
                                  <p className="text-[11px] text-zinc-400 line-clamp-1">
                                    {stg.description}
                                  </p>
                                </div>
                              </div>

                              <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 group-hover:text-zinc-200">
                                <span className="text-[11px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-300">
                                  {stg.keyQuestions.length} perguntas
                                </span>
                                <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-indigo-400 transition-transform group-hover:translate-x-1" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW 3: CARDS COMPLETOS */}
                {activeView === 'cards' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeFramework.stages.map((stg, idx) => (
                      <div
                        key={stg.id || idx}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 space-y-4 hover:border-zinc-700 transition-all flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="w-6 h-6 rounded-md bg-indigo-600/30 text-indigo-400 text-xs font-bold flex items-center justify-center border border-indigo-500/40">
                              {idx + 1}
                            </span>
                            <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">
                              Etapa {idx + 1}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-base font-bold text-white">{stg.title}</h4>
                            <p className="text-xs text-zinc-400 mt-0.5">{stg.description}</p>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-zinc-800">
                            <span className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
                              <HelpCircle className="w-3 h-3" /> Perguntas Chave:
                            </span>
                            <ul className="space-y-1.5">
                              {stg.keyQuestions.map((q, qIdx) => (
                                <li
                                  key={qIdx}
                                  className="text-xs text-zinc-300 bg-zinc-950/60 p-2 rounded-lg border border-zinc-800/80 flex items-start justify-between gap-2"
                                >
                                  <span>&ldquo;{q}&rdquo;</span>
                                  <button
                                    onClick={() => handleCopy(q)}
                                    className="text-zinc-500 hover:text-indigo-400 p-0.5 shrink-0"
                                  >
                                    {copiedText === q ? (
                                      <Check className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="space-y-1.5 pt-2">
                            <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                              <ListChecks className="w-3 h-3" /> Checklist do Closer:
                            </span>
                            <ul className="space-y-1">
                              {stg.checklistItems.map((chk, cIdx) => (
                                <li
                                  key={cIdx}
                                  className="text-[11px] text-zinc-400 flex items-center gap-1.5"
                                >
                                  <CheckCircle2 className="w-3 h-3 text-emerald-500/70 shrink-0" />
                                  <span>{chk}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-zinc-800/80 text-right">
                          <button
                            onClick={() => {
                              setSelectedStageIndex(idx);
                              setActiveView('timeline');
                            }}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
                          >
                            <span>Focar nesta etapa</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 bg-zinc-900 border border-zinc-800 rounded-2xl">
                <GitBranch className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-white">Nenhum framework encontrado</h3>
                <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                  Clique no botão abaixo para restaurar os frameworks de fábrica ou criar um novo.
                </p>
                <button
                  onClick={handleResetDefaults}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
                >
                  Restaurar Roteiros Padrão
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* CREATE / EDIT FRAMEWORK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                  <GitBranch className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingFramework ? 'Editar Roteiro Comercial' : 'Criar Novo Roteiro Comercial'}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Defina o nome, objetivo geral e configure cada uma das etapas da negociação.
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
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* General Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Nome do Framework / Roteiro *
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ex: SPIN Selling B2B Estratégico"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Tagline Resumida</label>
                  <input
                    type="text"
                    value={formTagline}
                    onChange={(e) => setFormTagline(e.target.value)}
                    placeholder="Ex: Metodologia investigativa para tickets acima de R$ 15k"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">
                    Descrição Detalhada & Diretriz Geral
                  </label>
                  <textarea
                    rows={2}
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Explique o propósito deste framework e quando ele deve ser utilizado pelo time..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>

              {/* Stages Management Section */}
              <div className="pt-4 border-t border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      Etapas da Negociação ({formStages.length})
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Configure as fases sequenciais do funil comercial.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddStage}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-300 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar Etapa</span>
                  </button>
                </div>

                {/* Stage Editor Split: Left is Stages List, Right is Stage Details Editor */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-zinc-800 rounded-xl bg-zinc-950/50 p-3">
                  {/* Left Column: Stage Selector */}
                  <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                    {formStages.map((stg, sIdx) => {
                      const isEditing = editingStageIdx === sIdx;
                      return (
                        <div
                          key={stg.id || sIdx}
                          onClick={() => setEditingStageIdx(sIdx)}
                          className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                            isEditing
                              ? 'bg-indigo-600/20 border-indigo-500/50 text-white font-semibold'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="w-4 h-4 rounded-full bg-zinc-800 text-[10px] flex items-center justify-center shrink-0">
                              {sIdx + 1}
                            </span>
                            <span className="truncate">{stg.title}</span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStage(sIdx, 'up');
                              }}
                              disabled={sIdx === 0}
                              className="text-zinc-500 hover:text-white disabled:opacity-20 px-1"
                              title="Subir etapa"
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStage(sIdx, 'down');
                              }}
                              disabled={sIdx === formStages.length - 1}
                              className="text-zinc-500 hover:text-white disabled:opacity-20 px-1"
                              title="Descer etapa"
                            >
                              ▼
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveStage(sIdx);
                              }}
                              className="text-zinc-500 hover:text-rose-400 px-1"
                              title="Remover etapa"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Selected Stage Details */}
                  <div className="md:col-span-2 bg-zinc-900 rounded-xl p-4 border border-zinc-800 space-y-4">
                    {editingStageIdx !== null && formStages[editingStageIdx] ? (
                      (() => {
                        const stg = formStages[editingStageIdx];
                        return (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-2">
                              <div>
                                <label className="text-[11px] font-semibold text-zinc-400">
                                  Título da Etapa
                                </label>
                                <input
                                  type="text"
                                  value={stg.title}
                                  onChange={(e) => {
                                    const copy = [...formStages];
                                    copy[editingStageIdx].title = e.target.value;
                                    setFormStages(copy);
                                  }}
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                              </div>

                              <div>
                                <label className="text-[11px] font-semibold text-zinc-400">
                                  Descrição / Objetivo da Etapa
                                </label>
                                <input
                                  type="text"
                                  value={stg.description}
                                  onChange={(e) => {
                                    const copy = [...formStages];
                                    copy[editingStageIdx].description = e.target.value;
                                    setFormStages(copy);
                                  }}
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                              </div>
                            </div>

                            {/* Key Questions list */}
                            <div className="space-y-2">
                              <label className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
                                <HelpCircle className="w-3.5 h-3.5" />
                                Perguntas-Chave Mandatórias ({stg.keyQuestions.length})
                              </label>

                              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                {stg.keyQuestions.map((q, qIdx) => (
                                  <div
                                    key={qIdx}
                                    className="flex items-center justify-between gap-2 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300"
                                  >
                                    <span className="truncate">&ldquo;{q}&rdquo;</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveQuestionFromStage(qIdx)}
                                      className="text-zinc-500 hover:text-rose-400 shrink-0"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ))}
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={newQuestionInput}
                                  onChange={(e) => setNewQuestionInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddQuestionToStage();
                                    }
                                  }}
                                  placeholder="Digitar nova pergunta e pressionar Enter..."
                                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                  type="button"
                                  onClick={handleAddQuestionToStage}
                                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold rounded-lg text-white"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            {/* Checklist items list */}
                            <div className="space-y-2">
                              <label className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                <ListChecks className="w-3.5 h-3.5" />
                                Itens de Checklist do Closer ({stg.checklistItems.length})
                              </label>

                              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                {stg.checklistItems.map((chk, cIdx) => (
                                  <div
                                    key={cIdx}
                                    className="flex items-center justify-between gap-2 bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-300"
                                  >
                                    <span className="truncate">{chk}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveChecklistFromStage(cIdx)}
                                      className="text-zinc-500 hover:text-rose-400 shrink-0"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ))}
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={newChecklistInput}
                                  onChange={(e) => setNewChecklistInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddChecklistToStage();
                                    }
                                  }}
                                  placeholder="Digitar item do checklist..."
                                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                  type="button"
                                  onClick={handleAddChecklistToStage}
                                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold rounded-lg text-white"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            {/* Trigger keywords */}
                            <div className="space-y-2">
                              <label className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5 text-indigo-400" />
                                Palavras-Gatilho de Transição por IA
                              </label>
                              <div className="flex flex-wrap gap-1.5 mb-1.5">
                                {(stg.detectedTriggerKeywords || []).map((kw, kwIdx) => (
                                  <span
                                    key={kwIdx}
                                    className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 flex items-center gap-1"
                                  >
                                    {kw}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveKeywordFromStage(kwIdx)}
                                      className="text-zinc-500 hover:text-rose-400 ml-0.5"
                                    >
                                      ✕
                                    </button>
                                  </span>
                                ))}
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={newKeywordInput}
                                  onChange={(e) => setNewKeywordInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddKeywordToStage();
                                    }
                                  }}
                                  placeholder="Ex: orçamento, proposta, decisor..."
                                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                  type="button"
                                  onClick={handleAddKeywordToStage}
                                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold rounded-lg text-white"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-10 text-zinc-500 text-xs">
                        Selecione uma etapa à esquerda para editar seus detalhes.
                      </div>
                    )}
                  </div>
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
                onClick={handleSaveFramework}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
              >
                Salvar Roteiro Comercial
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
