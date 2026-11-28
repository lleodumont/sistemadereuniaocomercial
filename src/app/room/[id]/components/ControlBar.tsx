'use client';

import React from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ScreenShare,
  PhoneOff,
  Sparkles,
  Maximize2,
  Minimize2,
  Settings,
  ShieldCheck
} from 'lucide-react';

interface ControlBarProps {
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  isCopilotOpen?: boolean;
  isRecording?: boolean;
  role: 'closer' | 'lead';
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleCopilot?: () => void;
  onToggleRecording?: () => void;
  onLeaveCall: () => void;
  roomTitle?: string;
  durationFormatted?: string;
}

export function ControlBar({
  isMuted,
  isVideoOff,
  isScreenSharing,
  isCopilotOpen = true,
  isRecording = true,
  role,
  onToggleMic,
  onToggleVideo,
  onToggleScreenShare,
  onToggleCopilot,
  onToggleRecording,
  onLeaveCall,
  roomTitle = 'Reunião Comercial',
  durationFormatted = '00:00'
}: ControlBarProps) {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <footer className="w-full bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800/80 px-4 py-3 flex items-center justify-between z-40 select-none">
      {/* Left: Room Info & Cloud Recording Badge */}
      <div className="flex items-center gap-3 min-w-[200px]">
        <div className="hidden sm:flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-zinc-100 truncate max-w-[180px]">
              {roomTitle}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 px-1.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" /> Criptografada
            </span>
          </div>
          <span className="text-xs text-zinc-400 font-mono">{durationFormatted}</span>
        </div>

        {/* Closer Cloud Recording Indicator */}
        {role === 'closer' && (
          <div
            onClick={onToggleRecording}
            title={isRecording ? 'Gravação ativa na nuvem (Clique para pausar)' : 'Gravação pausada (Clique para retomar)'}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-all ${
              isRecording
                ? 'bg-rose-950/70 border-rose-600/50 text-rose-300'
                : 'bg-zinc-900 border-zinc-700 text-zinc-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isRecording ? 'bg-rose-500 animate-pulse' : 'bg-zinc-500'
              }`}
            />
            <span>{isRecording ? 'REC Nuvem' : 'REC Pausado'}</span>
          </div>
        )}
      </div>

      {/* Center: Essential Meeting Controls (Google Meet style) */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mic Toggle */}
        <button
          onClick={onToggleMic}
          title={isMuted ? 'Ativar Microfone' : 'Desativar Microfone'}
          className={`p-3 sm:p-3.5 rounded-full transition-all duration-200 shadow-lg flex items-center justify-center ${
            isMuted
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/60'
          }`}
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Camera Toggle */}
        <button
          onClick={onToggleVideo}
          title={isVideoOff ? 'Ativar Câmera' : 'Desativar Câmera'}
          className={`p-3 sm:p-3.5 rounded-full transition-all duration-200 shadow-lg flex items-center justify-center ${
            isVideoOff
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-950/50'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/60'
          }`}
        >
          {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
        </button>

        {/* Screen Share Toggle */}
        <button
          onClick={onToggleScreenShare}
          title={isScreenSharing ? 'Parar Compartilhamento' : 'Compartilhar Tela'}
          className={`p-3 sm:p-3.5 rounded-full transition-all duration-200 shadow-lg flex items-center justify-center ${
            isScreenSharing
              ? 'bg-sky-600 hover:bg-sky-500 text-white'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/60'
          }`}
        >
          <ScreenShare className="w-5 h-5" />
        </button>

        {/* Closer Copilot Toggle (Closer Only) */}
        {role === 'closer' && onToggleCopilot && (
          <button
            onClick={onToggleCopilot}
            title={isCopilotOpen ? 'Ocultar Copiloto IA' : 'Abrir Copiloto IA'}
            className={`px-3.5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all duration-200 shadow-lg border ${
              isCopilotOpen
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400/50 shadow-indigo-950/60'
                : 'bg-zinc-800 hover:bg-zinc-700 text-indigo-300 border-indigo-900/40'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
            <span className="hidden md:inline">Copiloto IA</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </button>
        )}

        {/* End Call Button */}
        <button
          onClick={onLeaveCall}
          title="Encerrar / Sair da Reunião"
          className="px-4 sm:px-5 py-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-rose-950/60 transition-all duration-200 ml-2"
        >
          <PhoneOff className="w-5 h-5" />
          <span className="hidden sm:inline">Encerrar</span>
        </button>
      </div>

      {/* Right: Auxiliary Controls */}
      <div className="flex items-center gap-2 min-w-[200px] justify-end">
        <button
          onClick={toggleFullscreen}
          title="Alternar Tela Cheia"
          className="p-2.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
        <button
          title="Configurações de Dispositivos"
          onClick={() => alert('Dispositivos de áudio e vídeo configurados automaticamente.')}
          className="p-2.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </footer>
  );
}
