'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { LeadView } from './LeadView';
import { CloserView } from './CloserView';
import { Objection, Role, TranscriptEntry } from '@/types/sales';
import {
  analyzeSpeech,
  getFramework,
  getRecommendedQuestion
} from '@/lib/copilot-engine';

export function RoomContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const roomId = (params?.id as string) || 'demo';

  // Read role from query param (?role=closer or ?role=lead), default to 'lead'
  const roleParam = searchParams.get('role');
  const role: Role = roleParam === 'closer' ? 'closer' : 'lead';

  const defaultCloserName = 'Leonardo Dumont';
  const defaultLeadName = 'Dr. Ricardo Matos';

  const closerName = searchParams.get('closerName') || defaultCloserName;
  const leadName = searchParams.get('name') || defaultLeadName;
  const roomTitle = searchParams.get('title') || `Reunião Estratégica #${roomId}`;

  // Media streams & controls state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);

  // Active speaking states
  const [isLeadSpeaking, setIsLeadSpeaking] = useState(false);
  const [isCloserSpeaking, setIsCloserSpeaking] = useState(false);

  // Meeting duration timer
  const [durationSeconds, setDurationSeconds] = useState(0);

  // Sales Copilot State
  const [currentFrameworkId, setCurrentFrameworkId] = useState('spin');
  const [currentStageId, setCurrentStageId] = useState('spin_situacao');
  const [activeObjection, setActiveObjection] = useState<Objection | null>(null);
  const [recommendedQuestion, setRecommendedQuestion] = useState(
    'Como funciona a operação comercial de vocês hoje?'
  );
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([
    {
      id: 'init-1',
      speaker: 'closer',
      text: 'Olá Ricardo, seja muito bem-vindo! Consegue me ouvir e me ver bem?',
      timestamp: '00:01'
    },
    {
      id: 'init-2',
      speaker: 'lead',
      text: 'Olá Leonardo! Perfeito, áudio e vídeo 100% por aqui.',
      timestamp: '00:05'
    }
  ]);

  // Meeting Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setDurationSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Safe WebRTC local media initialization with graceful fallback
  useEffect(() => {
    let mounted = true;

    async function initMedia() {
      try {
        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: true
          });
          if (mounted) {
            setLocalStream(stream);
          }
        }
      } catch (err) {
        console.warn('WebRTC Camera/Mic indisponível ou permissão não concedida, operando em modo avatar virtual:', err);
        if (mounted) {
          setIsVideoOff(true);
        }
      }
    }

    initMedia();

    return () => {
      mounted = false;
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Media Toggle Handlers
  const handleToggleMic = useCallback(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setIsMuted((prev) => !prev);
  }, [localStream]);

  const handleToggleVideo = useCallback(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
    }
    setIsVideoOff((prev) => !prev);
  }, [localStream]);

  const handleToggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      if (screenTrackRef.current) {
        screenTrackRef.current.stop();
        screenTrackRef.current = null;
      }
      setIsScreenSharing(false);
    } else {
      try {
        if (navigator.mediaDevices?.getDisplayMedia) {
          const screenStream = await navigator.mediaDevices.getDisplayMedia({
            video: true
          });
          const track = screenStream.getVideoTracks()[0];
          screenTrackRef.current = track;
          track.onended = () => {
            setIsScreenSharing(false);
            screenTrackRef.current = null;
          };
          setIsScreenSharing(true);
        }
      } catch (err) {
        console.warn('Compartilhamento de tela cancelado ou não suportado:', err);
      }
    }
  }, [isScreenSharing]);

  const handleLeaveCall = useCallback(() => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (screenTrackRef.current) {
      screenTrackRef.current.stop();
    }
    const confirmLeave = window.confirm('Deseja realmente encerrar a conferência?');
    if (confirmLeave) {
      router.push('/');
    }
  }, [localStream, router]);

  // Speech simulation & AI Copilot Analysis
  const handleSimulateSpeech = useCallback(
    (text: string, speaker: 'closer' | 'lead') => {
      // 1. Speaking animation trigger
      if (speaker === 'lead') {
        setIsLeadSpeaking(true);
        setTimeout(() => setIsLeadSpeaking(false), 2500);
      } else {
        setIsCloserSpeaking(true);
        setTimeout(() => setIsCloserSpeaking(false), 2500);
      }

      // 2. Real-time Copilot Engine Analysis
      const analysis = analyzeSpeech(text, currentFrameworkId, currentStageId);

      // 3. Update Objection Radar
      if (analysis.detectedObjection) {
        setActiveObjection(analysis.detectedObjection);
      }

      // 4. Update Framework Stage if advanced
      if (analysis.isStageAdvanced && analysis.nextStageId) {
        setCurrentStageId(analysis.nextStageId);
      }

      // 5. Update Recommended Question
      if (analysis.recommendedQuestion) {
        setRecommendedQuestion(analysis.recommendedQuestion);
      }

      // 6. Update Transcript
      const newEntry: TranscriptEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        speaker,
        text,
        timestamp: formatDuration(durationSeconds),
        detectedObjection: analysis.detectedObjection,
        stageAdvancement: analysis.isStageAdvanced ? analysis.nextStageTitle : undefined
      };

      setTranscript((prev) => [...prev, newEntry]);

      // 7. Auto-check items if speech matches keywords
      const fw = getFramework(currentFrameworkId);
      const activeStage = fw.stages.find((s) => s.id === (analysis.nextStageId || currentStageId));
      if (activeStage) {
        activeStage.checklistItems.forEach((item, idx) => {
          const lowerText = text.toLowerCase();
          const lowerItem = item.toLowerCase();
          const itemKeywords = lowerItem.split(' ').filter((w) => w.length > 4);
          const hasMatch = itemKeywords.some((w) => lowerText.includes(w));
          if (hasMatch) {
            setChecklistState((prev) => ({
              ...prev,
              [`${activeStage.id}-${idx}`]: true
            }));
          }
        });
      }
    },
    [currentFrameworkId, currentStageId, durationSeconds]
  );

  const handleStageChange = useCallback(
    (stageId: string) => {
      setCurrentStageId(stageId);
      const newQuestion = getRecommendedQuestion(currentFrameworkId, stageId);
      setRecommendedQuestion(newQuestion);
    },
    [currentFrameworkId]
  );

  const handleFrameworkChange = useCallback((frameworkId: string) => {
    setCurrentFrameworkId(frameworkId);
    const fw = getFramework(frameworkId);
    if (fw.stages.length > 0) {
      setCurrentStageId(fw.stages[0].id);
      setRecommendedQuestion(fw.stages[0].keyQuestions[0] || 'Qual o principal foco hoje?');
    }
  }, []);

  const handleToggleChecklist = useCallback((stageId: string, itemIndex: number) => {
    const key = `${stageId}-${itemIndex}`;
    setChecklistState((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleDismissObjection = useCallback(() => {
    setActiveObjection(null);
  }, []);

  // Render Lead View or Closer View based on role
  if (role === 'closer') {
    return (
      <CloserView
        roomTitle={roomTitle}
        durationFormatted={formatDuration(durationSeconds)}
        localStream={localStream}
        remoteStream={remoteStream}
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        isScreenSharing={isScreenSharing}
        closerName={closerName}
        leadName={leadName}
        isLeadSpeaking={isLeadSpeaking}
        isCloserSpeaking={isCloserSpeaking}
        currentFrameworkId={currentFrameworkId}
        currentStageId={currentStageId}
        transcript={transcript}
        activeObjection={activeObjection}
        recommendedQuestion={recommendedQuestion}
        checklistState={checklistState}
        onToggleMic={handleToggleMic}
        onToggleVideo={handleToggleVideo}
        onToggleScreenShare={handleToggleScreenShare}
        onLeaveCall={handleLeaveCall}
        onStageChange={handleStageChange}
        onFrameworkChange={handleFrameworkChange}
        onToggleChecklist={handleToggleChecklist}
        onDismissObjection={handleDismissObjection}
        onSimulateSpeech={handleSimulateSpeech}
        onUpdateRecommendedQuestion={setRecommendedQuestion}
      />
    );
  }

  // Lead View: Absolutely zero AI indicators or sales prompts visible
  return (
    <LeadView
      roomTitle={roomTitle}
      durationFormatted={formatDuration(durationSeconds)}
      localStream={localStream}
      remoteStream={remoteStream}
      isMuted={isMuted}
      isVideoOff={isVideoOff}
      isScreenSharing={isScreenSharing}
      leadName={leadName}
      closerName={closerName}
      isCloserSpeaking={isCloserSpeaking}
      isLeadSpeaking={isLeadSpeaking}
      onToggleMic={handleToggleMic}
      onToggleVideo={handleToggleVideo}
      onToggleScreenShare={handleToggleScreenShare}
      onLeaveCall={handleLeaveCall}
    />
  );
}
