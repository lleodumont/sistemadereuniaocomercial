'use client';

import React, { useState } from 'react';
import { VideoTile } from './VideoTile';
import { ControlBar } from './ControlBar';
import { CopilotHUD } from './CopilotHUD';
import {
  Sparkles,
  ShieldCheck,
  Users,
  Mic,
  Maximize2,
  Minimize2,
  LayoutGrid
} from 'lucide-react';
import { Objection, TranscriptEntry } from '@/types/sales';

interface CloserViewProps {
  roomTitle: string;
  durationFormatted: string;
  connectionStatus?: 'connecting' | 'waiting' | 'connected' | 'disconnected';
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  closerName: string;
  leadName: string;
  isLeadSpeaking?: boolean;
  isCloserSpeaking?: boolean;
  currentFrameworkId: string;
  currentStageId: string;
  transcript: TranscriptEntry[];
  activeObjection: Objection | null;
  recommendedQuestion: string;
  checklistState: Record<string, boolean>;
  isRecording?: boolean;
  onToggleRecording?: () => void;
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeaveCall: () => void;
  onStageChange: (stageId: string) => void;
  onFrameworkChange: (frameworkId: string) => void;
  onToggleChecklist: (stageId: string, itemIndex: number) => void;
  onDismissObjection: () => void;
  onSimulateSpeech: (text: string, speaker: 'closer' | 'lead') => void;
  onUpdateRecommendedQuestion: (question: string) => void;
}

export function CloserView({
  roomTitle,
  durationFormatted,
  connectionStatus = 'waiting',
  localStream,
  remoteStream,
  isMuted,
  isVideoOff,
  isScreenSharing,
  closerName,
  leadName,
  isLeadSpeaking = false,
  isCloserSpeaking = false,
  currentFrameworkId,
  currentStageId,
  transcript,
  activeObjection,
  recommendedQuestion,
  checklistState,
  isRecording = true,
  onToggleRecording,
  onToggleMic,
  onToggleVideo,
  onToggleScreenShare,
  onLeaveCall,
  onStageChange,
  onFrameworkChange,
  onToggleChecklist,
  onDismissObjection,
  onSimulateSpeech,
  onUpdateRecommendedQuestion
}: CloserViewProps) {
  const [isCopilotOpen, setIsCopilotOpen] = useState(true);
  const [layoutMode, setLayoutMode] = useState<'pip' | 'grid'>('pip');

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      {/* Top Header with Closer Status Badges */}
      <header className="h-14 px-4 sm:px-6 border-b border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md flex items-center justify-between z-30 select-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 border border-indigo-400/30 flex items-center justify-center font-bold text-white text-sm shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-zinc-100">{roomTitle}</h1>
              <span className="bg-indigo-950/80 text-indigo-300 border border-indigo-700/60 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Visão Closer / IA Ativa
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
              {connectionStatus === 'connected' ? (
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  P2P Conectado (Áudio & Vídeo Ativos)
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Aguardando entrada do cliente...
                </span>
              )}
              <span>•</span>
              <span className="font-mono">{durationFormatted}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Layout switcher */}
          <button
            onClick={() => setLayoutMode(layoutMode === 'pip' ? 'grid' : 'pip')}
            title="Alternar Layout de Vídeo (PiP / Grid)"
            className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-300 bg-zinc-800/90 hover:bg-zinc-700 px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-zinc-400" />
            <span>{layoutMode === 'pip' ? 'Layout Grid' : 'Layout Destaque'}</span>
          </button>

          {/* Participants */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-300 bg-zinc-900/90 px-3 py-1.5 rounded-lg border border-zinc-800">
            <Users className="w-3.5 h-3.5 text-zinc-400" />
            <span>2 participantes</span>
          </div>
        </div>
      </header>

      {/* Center Layout: Video Area + Copilot HUD */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left / Center: Video Conferencing Grid */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 flex items-center justify-center relative overflow-hidden bg-zinc-950">
          {layoutMode === 'pip' ? (
            /* PiP Layout: Lead in Main Spotlight, Closer in PiP */
            <div className="w-full h-full max-w-6xl max-h-[85vh] relative flex items-center justify-center">
              {/* Highlighted Lead Video */}
              <VideoTile
                name={leadName}
                role="lead"
                stream={remoteStream}
                isSpeaking={isLeadSpeaking}
                highlightBorder={!!activeObjection}
                subLabel="Lead Convidado (Em negociação)"
              />

              {/* Closer Self-view floating in corner */}
              <div className="absolute bottom-4 right-4 w-44 sm:w-60 md:w-68 aspect-video z-20 shadow-2xl rounded-2xl overflow-hidden border-2 border-indigo-900/60 bg-zinc-900">
                <VideoTile
                  name={closerName}
                  role="closer"
                  stream={localStream}
                  isLocal={true}
                  isMuted={isMuted}
                  isVideoOff={isVideoOff}
                  isSpeaking={isCloserSpeaking}
                  subLabel="Você (Closer)"
                />
              </div>
            </div>
          ) : (
            /* Side-by-side Grid Layout */
            <div className="w-full h-full max-w-6xl max-h-[85vh] grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full h-full">
                <VideoTile
                  name={leadName}
                  role="lead"
                  stream={remoteStream}
                  isSpeaking={isLeadSpeaking}
                  highlightBorder={!!activeObjection}
                  subLabel="Lead Convidado"
                />
              </div>
              <div className="w-full h-full">
                <VideoTile
                  name={closerName}
                  role="closer"
                  stream={localStream}
                  isLocal={true}
                  isMuted={isMuted}
                  isVideoOff={isVideoOff}
                  isSpeaking={isCloserSpeaking}
                  subLabel="Você (Closer)"
                />
              </div>
            </div>
          )}

          {/* Real-time Floating Objection HUD Banner over the video */}
          {activeObjection && (
            <div className="absolute top-4 left-4 right-4 sm:left-10 sm:right-10 z-30 pointer-events-auto max-w-4xl mx-auto">
              <div className="bg-zinc-950/95 border-2 border-rose-500 rounded-2xl p-4 shadow-[0_0_40px_rgba(244,63,94,0.4)] backdrop-blur-xl animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-rose-500/30">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                      🚨 Objeção Detectada em Tempo Real: {activeObjection.title}
                    </span>
                  </div>
                  <button
                    onClick={onDismissObjection}
                    className="text-xs font-semibold px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow flex items-center gap-1 shrink-0"
                  >
                    ✓ Marcar Contornada
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-zinc-900/90 p-2.5 rounded-xl border border-zinc-800">
                    <span className="text-indigo-400 font-bold block mb-1">1. Validação (Fale agora para desarmar):</span>
                    <p className="text-zinc-100 italic leading-relaxed">&quot;{activeObjection.counterStrategy.validation}&quot;</p>
                  </div>
                  <div className="bg-zinc-900/90 p-2.5 rounded-xl border border-zinc-800">
                    <span className="text-emerald-400 font-bold block mb-1">2. Pergunta de Reversão (Retome o controle):</span>
                    <p className="text-zinc-100 font-medium leading-relaxed">&quot;{activeObjection.counterStrategy.question}&quot;</p>
                  </div>
                </div>
                <div className="mt-2 text-[11px] text-rose-300 bg-rose-950/40 px-3 py-1 rounded-lg border border-rose-900/40 flex items-center gap-1.5">
                  <strong className="text-rose-400 shrink-0">⚠️ Armadilha:</strong>
                  <span>{activeObjection.counterStrategy.trapToAvoid}</span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Right Side: Copilot HUD */}
        {isCopilotOpen && (
          <CopilotHUD
            currentFrameworkId={currentFrameworkId}
            currentStageId={currentStageId}
            transcript={transcript}
            activeObjection={activeObjection}
            recommendedQuestion={recommendedQuestion}
            checklistState={checklistState}
            onStageChange={onStageChange}
            onFrameworkChange={onFrameworkChange}
            onToggleChecklist={onToggleChecklist}
            onDismissObjection={onDismissObjection}
            onSimulateSpeech={onSimulateSpeech}
            onUpdateRecommendedQuestion={onUpdateRecommendedQuestion}
          />
        )}
      </div>

      {/* Bottom Control Bar */}
      <ControlBar
        role="closer"
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        isScreenSharing={isScreenSharing}
        isCopilotOpen={isCopilotOpen}
        isRecording={isRecording}
        onToggleRecording={onToggleRecording}
        onToggleMic={onToggleMic}
        onToggleVideo={onToggleVideo}
        onToggleScreenShare={onToggleScreenShare}
        onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
        onLeaveCall={onLeaveCall}
        roomTitle={roomTitle}
        durationFormatted={durationFormatted}
      />
    </div>
  );
}
