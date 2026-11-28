'use client';

import React from 'react';
import { VideoTile } from './VideoTile';
import { ControlBar } from './ControlBar';
import { ShieldCheck, Users } from 'lucide-react';

interface LeadViewProps {
  roomTitle: string;
  durationFormatted: string;
  connectionStatus?: 'connecting' | 'waiting' | 'connected' | 'disconnected';
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  leadName: string;
  closerName: string;
  isCloserSpeaking?: boolean;
  isLeadSpeaking?: boolean;
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onLeaveCall: () => void;
}

export function LeadView({
  roomTitle,
  durationFormatted,
  connectionStatus = 'waiting',
  localStream,
  remoteStream,
  isMuted,
  isVideoOff,
  isScreenSharing,
  leadName,
  closerName,
  isCloserSpeaking = false,
  isLeadSpeaking = false,
  onToggleMic,
  onToggleVideo,
  onToggleScreenShare,
  onLeaveCall
}: LeadViewProps) {
  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      {/* Clean, minimalist header (Google Meet style) */}
      <header className="h-14 px-6 border-b border-zinc-800/60 bg-zinc-900/40 backdrop-blur-md flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/80 flex items-center justify-center font-bold text-emerald-400 text-sm">
            A
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">{roomTitle}</h1>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
              {connectionStatus === 'connected' ? (
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> Conexão ponta a ponta ativa
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-amber-400 font-medium animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> Conectando à reunião...
                </span>
              )}
              <span>•</span>
              <span className="font-mono">{durationFormatted}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-800">
          <Users className="w-3.5 h-3.5 text-zinc-400" />
          <span>2 participantes na sala</span>
        </div>
      </header>

      {/* Main Video Arena: Google Meet layout */}
      <main className="flex-1 p-4 md:p-6 flex items-center justify-center relative overflow-hidden">
        {/* Remote Participant (Closer) in Highlight / Main Area */}
        <div className="w-full h-full max-w-6xl max-h-[85vh] relative flex items-center justify-center">
          <VideoTile
            name={closerName}
            role="closer"
            stream={remoteStream}
            isSpeaking={isCloserSpeaking}
            subLabel="Apresentador da Reunião"
          />

          {/* Local Participant (Lead self-view) floating in bottom-right corner */}
          <div className="absolute bottom-4 right-4 w-44 sm:w-60 md:w-72 aspect-video z-20 shadow-2xl rounded-2xl overflow-hidden border-2 border-zinc-700/80 bg-zinc-900">
            <VideoTile
              name={leadName}
              role="lead"
              stream={localStream}
              isLocal={true}
              isMuted={isMuted}
              isVideoOff={isVideoOff}
              isSpeaking={isLeadSpeaking}
              subLabel="Você"
            />
          </div>
        </div>
      </main>

      {/* Clean Control Bar */}
      <ControlBar
        role="lead"
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        isScreenSharing={isScreenSharing}
        onToggleMic={onToggleMic}
        onToggleVideo={onToggleVideo}
        onToggleScreenShare={onToggleScreenShare}
        onLeaveCall={onLeaveCall}
        roomTitle={roomTitle}
        durationFormatted={durationFormatted}
      />
    </div>
  );
}
