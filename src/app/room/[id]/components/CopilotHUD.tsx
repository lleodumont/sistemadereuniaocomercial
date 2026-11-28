'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  Zap,
  Copy,
  Check,
  Send,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  Volume2,
  RefreshCw,
  Lightbulb,
  Radio,
  Sliders,
  Mic,
  MicOff
} from 'lucide-react';
import {
  Objection,
  Framework,
  TranscriptEntry,
  SpeechAnalysisResult
} from '@/types/sales';
import {
  DEFAULT_FRAMEWORKS,
  SAMPLE_LEAD_PHRASES,
  analyzeSpeech,
  getFramework,
  getRecommendedQuestion
} from '@/lib/copilot-engine';

interface CopilotHUDProps {
  currentFrameworkId: string;
  currentStageId: string;
  transcript: TranscriptEntry[];
  activeObjection: Objection | null;
  recommendedQuestion: string;
  checklistState: Record<string, boolean>;
  onStageChange: (stageId: string) => void;
  onFrameworkChange: (frameworkId: string) => void;
  onToggleChecklist: (stageId: string, itemIndex: number) => void;
  onDismissObjection: () => void;
  onSimulateSpeech: (text: string, speaker: 'closer' | 'lead') => void;
  onUpdateRecommendedQuestion: (question: string) => void;
}

export function CopilotHUD({
  currentFrameworkId,
  currentStageId,
  transcript,
  activeObjection,
  recommendedQuestion,
  checklistState,
  onStageChange,
  onFrameworkChange,
  onToggleChecklist,
  onDismissObjection,
  onSimulateSpeech,
  onUpdateRecommendedQuestion
}: CopilotHUDProps) {
  const [inputText, setInputText] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'copilot' | 'transcript' | 'simulator'>('copilot');
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Real Microphone Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const [micRole, setMicRole] = useState<'lead' | 'closer'>('lead');
  const [interimSpeech, setInterimSpeech] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, []);

  const framework = getFramework(currentFrameworkId);
  const stages = framework.stages;
  const currentStage = stages.find((s) => s.id === currentStageId) || stages[0];
  const currentStageIndex = stages.findIndex((s) => s.id === currentStageId);

  // Check speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setSpeechSupported(!!SpeechRecognition);
    }
  }, []);

  const toggleMicListening = (roleToUse: 'lead' | 'closer' = micRole) => {
    if (typeof window === 'undefined') return;

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      setIsListening(false);
      if (interimSpeech.trim()) {
        onSimulateSpeech(interimSpeech.trim(), micRole);
        setActiveTab('copilot');
      }
      setInterimSpeech('');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        'Seu navegador não suporta a Web Speech API nativa. Recomendamos usar o Google Chrome, Edge ou Safari.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setMicRole(roleToUse);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          if (result.isFinal) {
            const finalTranscript = result[0].transcript.trim();
            if (finalTranscript) {
              if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
              onSimulateSpeech(finalTranscript, roleToUse);
              setActiveTab('copilot');
              setInterimSpeech('');
            }
          } else {
            currentInterim += result[0].transcript;
          }
        }
        if (currentInterim.trim()) {
          setInterimSpeech(currentInterim);
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            const captured = currentInterim.trim();
            if (captured) {
              onSimulateSpeech(captured, roleToUse);
              setActiveTab('copilot');
              setInterimSpeech('');
            }
          }, 1000);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'not-allowed') {
          alert('Permissão de microfone negada. Permita o uso do microfone no navegador.');
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimSpeech('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Erro ao iniciar gravação de voz:', err);
      setIsListening(false);
    }
  };

  // Auto-scroll transcript when updated
  useEffect(() => {
    if (activeTab === 'transcript') {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, activeTab]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCustomSend = (speaker: 'closer' | 'lead') => {
    if (!inputText.trim()) return;
    onSimulateSpeech(inputText.trim(), speaker);
    setInputText('');
  };

  const handleNextSuggestion = () => {
    const randomOffset = Math.random().toString(36).substring(2, 6);
    const newQ = getRecommendedQuestion(currentFrameworkId, currentStageId, randomOffset);
    onUpdateRecommendedQuestion(newQ);
  };

  // Metrics
  const leadWords = transcript
    .filter((t) => t.speaker === 'lead')
    .reduce((acc, curr) => acc + curr.text.split(' ').length, 0);
  const closerWords = transcript
    .filter((t) => t.speaker === 'closer')
    .reduce((acc, curr) => acc + curr.text.split(' ').length, 0);
  const totalWords = Math.max(leadWords + closerWords, 1);
  const leadRatio = Math.round((leadWords / totalWords) * 100);
  const closerRatio = 100 - leadRatio;

  return (
    <aside className="w-full lg:w-[420px] xl:w-[460px] h-full flex flex-col bg-zinc-950/95 border-l border-zinc-800/90 select-none backdrop-blur-xl">
      {/* Top Header */}
      <div className="p-3.5 border-b border-zinc-800/80 bg-zinc-900/60">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-indigo-500/30 animate-pulse" />
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
                Copiloto Comercial IA
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-indigo-950 text-indigo-300 border border-indigo-700/60 rounded">
                  v2.5
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Radio className="w-2.5 h-2.5 text-emerald-400 animate-pulse" />
                Monitoramento acústico & semântico ativo
              </p>
            </div>
          </div>

          {/* Framework selector dropdown */}
          <div className="flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={currentFrameworkId}
              onChange={(e) => onFrameworkChange(e.target.value)}
              className="text-xs bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-md px-2 py-1 outline-none focus:border-indigo-500"
            >
              {DEFAULT_FRAMEWORKS.map((fw) => (
                <option key={fw.id} value={fw.id}>
                  {fw.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Talk-to-Listen Ratio Bar */}
        <div className="bg-zinc-950/60 rounded-lg p-2 border border-zinc-800/60 text-[11px]">
          <div className="flex justify-between text-zinc-400 mb-1">
            <span>
              Lead falando:{' '}
              <strong className={leadRatio >= 50 ? 'text-emerald-400' : 'text-zinc-300'}>
                {leadRatio}%
              </strong>
            </span>
            <span>
              Closer falando:{' '}
              <strong className={closerRatio <= 50 ? 'text-indigo-400' : 'text-amber-400'}>
                {closerRatio}%
              </strong>
            </span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 transition-all duration-500"
              style={{ width: `${leadRatio}%` }}
            />
            <div
              className="bg-indigo-500 transition-all duration-500"
              style={{ width: `${closerRatio}%` }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1 mt-2.5">
          <button
            onClick={() => setActiveTab('copilot')}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'copilot'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
            }`}
          >
            HUD & Objeções
          </button>
          <button
            onClick={() => setActiveTab('transcript')}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all relative ${
              activeTab === 'transcript'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
            }`}
          >
            Transcrição ({transcript.length})
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-all ${
              activeTab === 'simulator'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
            }`}
          >
            Simulador de Voz
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {activeTab === 'copilot' && (
          <>
            {/* 1. OBJECTION RADAR / ALERT */}
            {activeObjection ? (
              <div className="relative rounded-xl bg-gradient-to-br from-rose-950/40 via-zinc-900 to-zinc-900 border-2 border-rose-500/80 shadow-[0_0_30px_rgba(244,63,94,0.3)] p-4 animate-in fade-in zoom-in-95 duration-300">
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                      Objeção Detectada!
                    </span>
                  </div>
                  <button
                    onClick={onDismissObjection}
                    className="text-[11px] text-zinc-400 hover:text-emerald-400 bg-zinc-800/90 hover:bg-zinc-700/90 px-2 py-0.5 rounded border border-zinc-700 flex items-center gap-1 transition-colors"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Marcar Contornada
                  </button>
                </div>

                <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  {activeObjection.title}
                </h3>

                {/* Counter Strategy Operational Blocks */}
                <div className="space-y-2.5 text-xs">
                  {/* Validation */}
                  <div className="bg-zinc-950/80 rounded-lg p-2.5 border border-zinc-800">
                    <div className="flex items-center justify-between text-indigo-300 font-semibold mb-1">
                      <span className="flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" /> 1. Validação (Desarme a tensão)
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            activeObjection.counterStrategy.validation,
                            'validation'
                          )
                        }
                        className="text-zinc-400 hover:text-white"
                        title="Copiar Validação"
                      >
                        {copiedKey === 'validation' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-zinc-200 italic leading-relaxed">
                      &quot;{activeObjection.counterStrategy.validation}&quot;
                    </p>
                  </div>

                  {/* Reversal Question */}
                  <div className="bg-zinc-950/80 rounded-lg p-2.5 border border-zinc-800">
                    <div className="flex items-center justify-between text-emerald-300 font-semibold mb-1">
                      <span className="flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-emerald-400" /> 2. Pergunta de Reversão
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            activeObjection.counterStrategy.question,
                            'question'
                          )
                        }
                        className="text-zinc-400 hover:text-white"
                        title="Copiar Pergunta"
                      >
                        {copiedKey === 'question' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-zinc-200 font-medium leading-relaxed">
                      &quot;{activeObjection.counterStrategy.question}&quot;
                    </p>
                  </div>

                  {/* Trap to avoid */}
                  <div className="bg-rose-950/30 rounded-lg p-2.5 border border-rose-900/50 text-rose-200">
                    <div className="font-semibold flex items-center gap-1 mb-1 text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Armadilha a Evitar:
                    </div>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {activeObjection.counterStrategy.trapToAvoid}
                    </p>
                  </div>

                  {/* Pro Tip */}
                  <div className="bg-amber-950/30 rounded-lg p-2 border border-amber-900/40 text-amber-200 flex items-start gap-1.5 text-[11px]">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Dica Pro:</strong> {activeObjection.counterStrategy.proTip}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/80 p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-950/60 border border-emerald-700/40 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-200">Nenhuma objeção ativa no momento</p>
                  <p className="text-zinc-400 text-[11px]">
                    O radar acústico monitora 7 categorias (preço, sócio, timing, e-mail, concorrente, etc.).
                  </p>
                </div>
              </div>
            )}

            {/* 2. SALES FRAMEWORK PROGRESS */}
            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800/80 p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                  Progresso do Framework ({framework.name})
                </h3>
                <span className="text-[10px] font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                  Etapa {currentStageIndex + 1} de {stages.length}
                </span>
              </div>

              {/* Progress Stepper */}
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {stages.map((stage, idx) => {
                  const isActive = stage.id === currentStageId;
                  const isPast = idx < currentStageIndex;
                  return (
                    <button
                      key={stage.id}
                      onClick={() => onStageChange(stage.id)}
                      className={`p-2 rounded-lg text-left transition-all relative border ${
                        isActive
                          ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200 shadow-sm'
                          : isPast
                          ? 'bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:border-zinc-500'
                          : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <div className="text-[10px] font-bold truncate flex items-center justify-between">
                        <span>{stage.title.split('.')[1] || stage.title}</span>
                        {isPast && <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" />}
                      </div>
                      <div className="text-[9px] text-zinc-400 line-clamp-1 mt-0.5">
                        {stage.description}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Stage Detail & Checklist */}
              <div className="bg-zinc-950/60 rounded-lg p-3 border border-zinc-800/80">
                <div className="text-xs font-semibold text-zinc-200 mb-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  {currentStage.title}: {currentStage.description}
                </div>

                {/* Checklist */}
                <div className="space-y-1.5 mt-2">
                  {currentStage.checklistItems.map((item, idx) => {
                    const checkKey = `${currentStage.id}-${idx}`;
                    const isChecked = !!checklistState[checkKey];
                    return (
                      <label
                        key={idx}
                        className="flex items-center gap-2 text-xs text-zinc-300 hover:text-zinc-100 cursor-pointer p-1 rounded hover:bg-zinc-900"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleChecklist(currentStage.id, idx)}
                          className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-800 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        <span className={isChecked ? 'line-through text-zinc-400' : ''}>
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. NEXT RECOMMENDED QUESTION */}
            <div className="rounded-xl bg-gradient-to-br from-indigo-950/40 via-zinc-900 to-zinc-900 border border-indigo-700/60 p-3.5 shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                  Próxima Pergunta Recomendada
                </span>
                <button
                  onClick={handleNextSuggestion}
                  className="text-[11px] text-indigo-400 hover:text-indigo-200 flex items-center gap-1 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/50"
                  title="Gerar outra pergunta para este estágio"
                >
                  <RefreshCw className="w-3 h-3" /> Outra Sugestão
                </button>
              </div>

              <div className="bg-zinc-950/80 rounded-lg p-3 border border-zinc-800/80 text-xs text-zinc-100 font-medium leading-relaxed flex items-start justify-between gap-2">
                <span>&quot;{recommendedQuestion}&quot;</span>
                <button
                  onClick={() => copyToClipboard(recommendedQuestion, 'recommended')}
                  className="text-zinc-400 hover:text-white shrink-0 mt-0.5"
                  title="Copiar Pergunta"
                >
                  {copiedKey === 'recommended' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}

        {/* 4. TRANSCRIPT TAB */}
        {activeTab === 'transcript' && (
          <div className="space-y-2.5">
            <div className="text-xs text-zinc-400 flex items-center justify-between pb-1 border-b border-zinc-800">
              <span>Registro de falas com identificador de voz</span>
              <span>{transcript.length} falas</span>
            </div>

            {transcript.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-400">
                Nenhuma fala registrada ainda. Use o Simulador de Voz abaixo ou fale pelo microfone.
              </div>
            ) : (
              transcript.map((entry) => {
                const isCloser = entry.speaker === 'closer';
                return (
                  <div
                    key={entry.id}
                    className={`p-2.5 rounded-xl text-xs border ${
                      isCloser
                        ? 'bg-indigo-950/20 border-indigo-900/40 ml-4'
                        : 'bg-zinc-900/60 border-zinc-800 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`font-semibold ${
                          isCloser ? 'text-indigo-300' : 'text-zinc-300'
                        }`}
                      >
                        {isCloser ? 'Closer (Você)' : 'Lead Convidado'}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-zinc-200 leading-relaxed">{entry.text}</p>

                    {/* Objection or Stage Badge */}
                    {entry.detectedObjection && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[10px] bg-rose-950 text-rose-300 border border-rose-800/80 px-2 py-0.5 rounded-md font-semibold">
                        <AlertTriangle className="w-2.5 h-2.5" /> Objeção detectada:{' '}
                        {entry.detectedObjection.title}
                      </div>
                    )}
                    {entry.stageAdvancement && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-2 py-0.5 rounded-md font-semibold">
                        <ChevronRight className="w-2.5 h-2.5" /> Avanço de etapa detectado
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={transcriptEndRef} />
          </div>
        )}

        {/* 5. SIMULATOR TAB */}
        {activeTab === 'simulator' && (
          <div className="space-y-3">
            {/* Real Microphone Roleplay Card */}
            <div className={`rounded-xl p-3.5 border transition-all ${
              isListening
                ? 'bg-rose-950/40 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)] animate-pulse'
                : 'bg-zinc-900/90 border-zinc-800'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  <Mic className={`w-4 h-4 ${isListening ? 'text-rose-400 animate-bounce' : 'text-indigo-400'}`} />
                  Falar no Microfone (Modo Roleplay)
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                  isListening
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {isListening ? '● Gravando sua voz...' : 'Pronto'}
                </span>
              </div>
              <p className="text-zinc-400 text-[11px] mb-3 leading-relaxed">
                Fale diretamente no seu microfone simulando as objeções do lead (ex: <em>&quot;Achei muito caro&quot;</em> ou <em>&quot;Preciso falar com meu sócio&quot;</em>). A IA transcreve sua voz e dispara o contorno ao vivo!
              </p>

              {/* Speaker Role Selector for Voice */}
              <div className="flex items-center gap-2 mb-3 text-[11px]">
                <span className="text-zinc-400">Você falará como:</span>
                <button
                  type="button"
                  onClick={() => setMicRole('lead')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                    micRole === 'lead'
                      ? 'bg-rose-600 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Lead (Cliente com Objeção)
                </button>
                <button
                  type="button"
                  onClick={() => setMicRole('closer')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                    micRole === 'closer'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Closer (Vendedor)
                </button>
              </div>

              {/* Voice Trigger Button */}
              <button
                type="button"
                onClick={() => toggleMicListening(micRole)}
                className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/20'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Parar Microfone (Processar Fala)</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Ligar Microfone e Falar como {micRole === 'lead' ? 'Lead' : 'Closer'}</span>
                  </>
                )}
              </button>

              {/* Interim Live Speech Bubble */}
              {isListening && (
                <div className="mt-2.5 p-2.5 bg-zinc-950/90 rounded-lg border border-rose-500/30 text-xs">
                  <div className="text-[10px] text-rose-400 font-semibold mb-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                    Capturando voz em tempo real:
                  </div>
                  <p className="text-zinc-200 italic">
                    {interimSpeech || 'Diga algo no microfone... Ex: "O preço está muito salgado para nós agora"'}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-zinc-400 tracking-wider">
                Ou clique nos gatilhos pré-configurados:
              </span>
              <div className="grid grid-cols-1 gap-1.5">
                {SAMPLE_LEAD_PHRASES.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onSimulateSpeech(sample.text, 'lead');
                      setActiveTab('copilot');
                    }}
                    className="p-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-800/80 hover:border-indigo-600/60 text-left transition-all text-xs group"
                  >
                    <div className="flex items-center justify-between text-indigo-300 font-medium mb-0.5">
                      <span className="group-hover:text-indigo-200">{sample.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-indigo-400 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="text-zinc-300 text-[11px] italic line-clamp-2">
                      &quot;{sample.text}&quot;
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Bottom Input Bar for Manual Speech Simulation */}
      <div className="p-3 border-t border-zinc-800/90 bg-zinc-900/70">
        <div className="text-[11px] text-zinc-400 mb-1.5 flex items-center justify-between">
          <span>Simular fala ou falar no microfone:</span>
          {isListening && (
            <span className="text-[10px] text-rose-400 animate-pulse font-semibold">
              ● Gravando voz...
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleMicListening('lead')}
            title="Ligar microfone para falar como Lead"
            className={`p-2 rounded-lg border text-xs font-semibold flex items-center justify-center transition-all ${
              isListening && micRole === 'lead'
                ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                : 'bg-zinc-800 hover:bg-zinc-700 text-rose-400 border-zinc-700'
            }`}
          >
            <Mic className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCustomSend('lead');
            }}
            placeholder={isListening ? 'Ouvindo sua voz...' : 'Ex: Está bem acima do orçamento...'}
            className="flex-1 bg-zinc-950 text-zinc-100 text-xs px-3 py-2 rounded-lg border border-zinc-700/80 focus:border-indigo-500 focus:outline-none placeholder:text-zinc-400"
          />
          <button
            onClick={() => handleCustomSend('lead')}
            title="Enviar fala como Lead"
            className="px-2.5 py-2 bg-rose-700 hover:bg-rose-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
          >
            <Send className="w-3 h-3" />
            <span>Lead</span>
          </button>
          <button
            onClick={() => handleCustomSend('closer')}
            title="Enviar fala como Closer"
            className="px-2.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm transition-colors"
          >
            <span>Closer</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
