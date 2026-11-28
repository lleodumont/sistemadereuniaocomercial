'use client';

import React, { useEffect, useRef } from 'react';
import { MicOff, VideoOff, Monitor, Sparkles } from 'lucide-react';

interface VideoTileProps {
  name: string;
  role: 'closer' | 'lead';
  stream?: MediaStream | null;
  isMuted?: boolean;
  isVideoOff?: boolean;
  isSpeaking?: boolean;
  isScreenShare?: boolean;
  isLocal?: boolean;
  subLabel?: string;
  highlightBorder?: boolean;
}

export function VideoTile({
  name,
  role,
  stream,
  isMuted = false,
  isVideoOff = false,
  isSpeaking = false,
  isScreenShare = false,
  isLocal = false,
  subLabel,
  highlightBorder = false
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const hasActiveVideoStream =
    stream &&
    stream.getVideoTracks().length > 0 &&
    stream.getVideoTracks().some((track) => track.enabled && track.readyState === 'live') &&
    !isVideoOff;

  return (
    <div
      className={`relative w-full h-full bg-zinc-950 rounded-2xl overflow-hidden flex items-center justify-center border transition-all duration-300 ${
        highlightBorder
          ? 'border-indigo-500 shadow-[0_0_25px_rgba(99,102,241,0.25)]'
          : isSpeaking
          ? 'border-emerald-500 ring-2 ring-emerald-500/30'
          : 'border-zinc-800/80 hover:border-zinc-700'
      }`}
    >
      {/* Video Element (always mounted in DOM so remote audio tracks never drop) */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full object-cover ${
          isLocal && !isScreenShare ? 'scale-x-[-1]' : ''
        } ${hasActiveVideoStream ? 'block' : 'hidden'}`}
      />

      {/* Sleek Avatar Fallback when video track is off or unavailable */}
      {!hasActiveVideoStream && (
        <div className="flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="relative mb-3">
            {isSpeaking && (
              <span className="absolute -inset-2 rounded-full bg-emerald-500/20 animate-ping" />
            )}
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold tracking-wider shadow-inner transition-transform duration-300 ${
                role === 'closer'
                  ? 'bg-gradient-to-tr from-indigo-700 to-violet-500 text-white shadow-indigo-900/40'
                  : 'bg-gradient-to-tr from-zinc-700 to-zinc-600 text-zinc-100 shadow-zinc-900/60'
              } ${isSpeaking ? 'scale-105' : 'scale-100'}`}
            >
              {initials || (role === 'closer' ? 'CL' : 'LD')}
            </div>
          </div>
          <p className="text-zinc-200 font-medium text-base">{name}</p>
          <span className="text-xs text-zinc-400 mt-0.5">
            {subLabel || (role === 'closer' ? 'Especialista Comercial' : 'Cliente Convidado')}
          </span>
          {isVideoOff && (
            <span className="inline-flex items-center gap-1 mt-2 text-[11px] text-zinc-400 bg-zinc-900/80 px-2 py-0.5 rounded-md border border-zinc-800">
              <VideoOff className="w-3 h-3 text-zinc-400" /> Câmera desligada
            </span>
          )}
        </div>
      )}

      {/* Badges Overlay */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
        {/* Name pill */}
        <div className="flex items-center gap-2 bg-zinc-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-800/80 text-zinc-100 text-xs shadow-md">
          <span className="font-semibold">{name}</span>
          {isLocal && <span className="text-zinc-400 text-[10px]">(Você)</span>}
          {role === 'closer' && (
            <span className="bg-indigo-950 text-indigo-300 border border-indigo-700/60 text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase tracking-wider flex items-center gap-0.5">
              <Sparkles className="w-2.5 h-2.5" /> Closer
            </span>
          )}
        </div>

        {/* Audio / Screen Indicator */}
        <div className="flex items-center gap-1.5">
          {isScreenShare && (
            <div className="bg-sky-500/90 text-white p-1.5 rounded-lg text-xs shadow-md backdrop-blur-md">
              <Monitor className="w-3.5 h-3.5" />
            </div>
          )}
          <div
            className={`p-1.5 rounded-lg text-xs shadow-md backdrop-blur-md ${
              isMuted
                ? 'bg-rose-500/90 text-white'
                : isSpeaking
                ? 'bg-emerald-500/90 text-white animate-pulse'
                : 'bg-zinc-900/80 text-zinc-300 border border-zinc-800'
            }`}
          >
            {isMuted ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <div className="flex items-center gap-0.5 px-0.5">
                <span className="w-1 h-3 bg-current rounded-full" />
                <span className={`w-1 bg-current rounded-full ${isSpeaking ? 'h-4' : 'h-2'}`} />
                <span className="w-1 h-2.5 bg-current rounded-full" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
