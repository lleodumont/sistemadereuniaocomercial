import React, { Suspense } from 'react';
import { RoomContainer } from './components/RoomContainer';

export const metadata = {
  title: 'Sala de Reunião | Argos AI - Grupo Dumont',
  description: 'Sala de videoconferência inteligente com copiloto em tempo real e gravação em nuvem.'
};

export default function MeetingRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-zinc-200">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Carregando sala de reunião...</p>
          </div>
        </div>
      }
    >
      <RoomContainer />
    </Suspense>
  );
}
