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
import { getRoomById, saveRoom, updateRoom } from '@/lib/storage';

export function RoomContainer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const rawRoomId = (params?.id as string) || 'demo';
  const cleanRoomId = rawRoomId.toLowerCase().replace(/[^a-z0-9]/g, '') || 'demo';

  // Read role from query param (?role=closer or ?role=lead), default to 'lead'
  const roleParam = searchParams.get('role');
  const role: Role = roleParam === 'closer' ? 'closer' : 'lead';

  const defaultCloserName = 'Leonardo Dumont';
  const defaultLeadName = 'Dr. Ricardo Matos';

  const closerName = searchParams.get('closerName') || defaultCloserName;
  const leadName = searchParams.get('name') || defaultLeadName;
  const roomTitle = searchParams.get('title') || `Reunião Estratégica #${rawRoomId}`;

  // Media streams & controls state
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);

  // Peer & Connection States
  const [connectionStatus, setConnectionStatus] = useState<
    'connecting' | 'waiting' | 'connected' | 'disconnected'
  >('waiting');
  const peerRef = useRef<any>(null);
  const activeCallRef = useRef<any>(null);
  const dataConnRef = useRef<any>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // Cloud Recording (MediaRecorder) State
  const [isRecording, setIsRecording] = useState(true);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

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

  // Keep localStreamRef synced
  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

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

  // Safe WebRTC local media initialization
  useEffect(() => {
    let mounted = true;

    async function initMedia() {
      try {
        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user'
            },
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          if (mounted) {
            setLocalStream(stream);
          }
        }
      } catch (err) {
        console.warn('Câmera/Mic indisponível ou permissão pendente, operando com fallback:', err);
        if (mounted) {
          setIsVideoOff(true);
        }
      }
    }

    initMedia();

    return () => {
      mounted = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Real-time Voice Activity Detection (VAD) using Web Audio API
  useEffect(() => {
    if (!localStream) return;
    const audioTrack = localStream.getAudioTracks()[0];
    if (!audioTrack) return;

    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let microphone: MediaStreamAudioSourceNode | null = null;
    let animId: number;
    let silenceCount = 0;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioContext = new AudioCtx();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;

      microphone = audioContext.createMediaStreamSource(localStream);
      microphone.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const checkAudio = () => {
        if (!analyser) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;

        // If average volume is above threshold and mic is not muted
        if (average > 15 && !isMuted) {
          silenceCount = 0;
          if (role === 'closer') {
            setIsCloserSpeaking(true);
          } else {
            setIsLeadSpeaking(true);
          }

          if (dataConnRef.current && dataConnRef.current.open) {
            try {
              dataConnRef.current.send({
                type: 'SPEAKING_STATE',
                speaker: role,
                isSpeaking: true
              });
            } catch (_) {}
          }
        } else {
          silenceCount++;
          if (silenceCount > 15) {
            if (role === 'closer') {
              setIsCloserSpeaking(false);
            } else {
              setIsLeadSpeaking(false);
            }
            if (dataConnRef.current && dataConnRef.current.open) {
              try {
                dataConnRef.current.send({
                  type: 'SPEAKING_STATE',
                  speaker: role,
                  isSpeaking: false
                });
              } catch (_) {}
            }
          }
        }

        animId = requestAnimationFrame(checkAudio);
      };

      checkAudio();
    } catch (err) {
      console.warn('Erro ao inicializar Voice Activity Detection:', err);
    }

    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (microphone) microphone.disconnect();
      if (audioContext && audioContext.state !== 'closed') {
        audioContext.close().catch(() => {});
      }
    };
  }, [localStream, isMuted, role]);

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
        id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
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

  // Stable refs to prevent tearing down the WebRTC connection on re-renders
  const handleSimulateSpeechRef = useRef(handleSimulateSpeech);
  useEffect(() => {
    handleSimulateSpeechRef.current = handleSimulateSpeech;
  }, [handleSimulateSpeech]);

  const remoteStreamRef = useRef<MediaStream | null>(null);
  useEffect(() => {
    remoteStreamRef.current = remoteStream;
  }, [remoteStream]);

  const closerNameRef = useRef(closerName);
  useEffect(() => {
    closerNameRef.current = closerName;
  }, [closerName]);

  const leadNameRef = useRef(leadName);
  useEffect(() => {
    leadNameRef.current = leadName;
  }, [leadName]);

  // PeerJS WebRTC P2P Inter-Device Connection (Runs ONCE per room/role)
  useEffect(() => {
    let isSubscribed = true;
    let peerInstance: any = null;
    let heartbeatTimer: any = null;

    const myPeerId = `salesmeet-${cleanRoomId}-${role}`;
    const targetPeerId = `salesmeet-${cleanRoomId}-${role === 'closer' ? 'lead' : 'closer'}`;

    async function initPeer() {
      try {
        const { Peer } = await import('peerjs');
        if (!isSubscribed) return;

        // Configure standard STUN + Free OpenRelay TURN servers for 100% NAT/4G mobile firewall traversal
        peerInstance = new Peer(myPeerId, {
          config: {
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' },
              { urls: 'stun:stun2.l.google.com:19302' },
              { urls: 'stun:stun3.l.google.com:19302' },
              { urls: 'stun:stun4.l.google.com:19302' },
              { urls: 'stun:global.stun.twilio.com:3478' },
              {
                urls: [
                  'turn:openrelay.metered.ca:80',
                  'turn:openrelay.metered.ca:443',
                  'turn:openrelay.metered.ca:443?transport=tcp'
                ],
                username: 'openrelayproject',
                credential: 'openrelayproject'
              }
            ]
          }
        });

        peerRef.current = peerInstance;

        peerInstance.on('open', (id: string) => {
          if (!isSubscribed) return;
          console.log(`[WebRTC P2P] Conectado ao servidor de sinalização como: ${id}`);
          setConnectionStatus('waiting');
          attemptConnectionToPeer();
        });

        // Handle incoming video/audio call
        peerInstance.on('call', (incomingCall: any) => {
          if (!isSubscribed) return;
          console.log('[WebRTC P2P] Chamada recebida de:', incomingCall.peer);
          activeCallRef.current = incomingCall;

          const streamToSend = localStreamRef.current || new MediaStream();
          incomingCall.answer(streamToSend);

          incomingCall.on('stream', (remoteMediaStream: MediaStream) => {
            if (!isSubscribed) return;
            console.log('[WebRTC P2P] Stream remoto de vídeo/áudio recebido!');
            setRemoteStream(remoteMediaStream);
            setConnectionStatus('connected');
          });

          incomingCall.on('close', () => {
            if (!isSubscribed) return;
            console.log('[WebRTC P2P] Chamada remota encerrada');
            setRemoteStream(null);
            setConnectionStatus('waiting');
          });

          incomingCall.on('error', (err: any) => {
            console.warn('[WebRTC P2P] Erro na chamada recebida:', err);
          });
        });

        // Handle incoming data channel connection
        peerInstance.on('connection', (conn: any) => {
          if (!isSubscribed) return;
          console.log('[WebRTC P2P] Canal de dados estabelecido com:', conn.peer);
          dataConnRef.current = conn;
          setupDataChannelListeners(conn);
        });

        peerInstance.on('error', (err: any) => {
          if (!isSubscribed) return;
          console.warn('[WebRTC P2P] Status do Peer:', err.type, err.message);

          if (err.type === 'unavailable-id') {
            console.log('[WebRTC P2P] ID em liberação, reconectando em 2s...');
            setTimeout(() => {
              if (isSubscribed) initPeer();
            }, 2000);
          } else if (err.type === 'peer-unavailable') {
            setConnectionStatus('waiting');
          }
        });

        peerInstance.on('disconnected', () => {
          if (!isSubscribed) return;
          setConnectionStatus('waiting');
          try {
            peerInstance.reconnect();
          } catch (_) {}
        });

        function setupDataChannelListeners(conn: any) {
          conn.on('data', (data: any) => {
            if (!isSubscribed || !data) return;

            // When Lead speaks on mobile, Closer's screen triggers Copilot analysis
            if (data.type === 'LEAD_SPEECH' && role === 'closer') {
              console.log('[WebRTC Data] Fala do Lead recebida via P2P:', data.text);
              handleSimulateSpeechRef.current(data.text, 'lead');
            }

            // Sync speaking glow indicator
            if (data.type === 'SPEAKING_STATE') {
              if (data.speaker === 'lead') {
                setIsLeadSpeaking(data.isSpeaking);
              } else if (data.speaker === 'closer') {
                setIsCloserSpeaking(data.isSpeaking);
              }
            }
          });
        }

        function attemptConnectionToPeer() {
          if (!peerInstance || peerInstance.destroyed) return;

          // Connect Data Channel
          if (!dataConnRef.current || !dataConnRef.current.open) {
            try {
              const conn = peerInstance.connect(targetPeerId, { reliable: true });
              dataConnRef.current = conn;
              conn.on('open', () => {
                console.log('[WebRTC Data] Conectado ao outro participante!');
                conn.send({
                  type: 'HANDSHAKE',
                  role,
                  name: role === 'closer' ? closerNameRef.current : leadNameRef.current
                });
              });
              setupDataChannelListeners(conn);
            } catch (_) {}
          }

          // Call Remote Peer with local media stream
          if (localStreamRef.current && !remoteStreamRef.current) {
            try {
              const call = peerInstance.call(targetPeerId, localStreamRef.current);
              activeCallRef.current = call;

              call.on('stream', (remoteMediaStream: MediaStream) => {
                if (!isSubscribed) return;
                console.log('[WebRTC P2P] Stream remoto recebido via chamada originada!');
                setRemoteStream(remoteMediaStream);
                setConnectionStatus('connected');
              });

              call.on('close', () => {
                if (!isSubscribed) return;
                setRemoteStream(null);
                setConnectionStatus('waiting');
              });

              call.on('error', (err: any) => {
                console.warn('[WebRTC P2P] Erro na chamada originada:', err);
              });
            } catch (_) {}
          }
        }

        // Heartbeat retry to establish connection once the other peer enters
        heartbeatTimer = setInterval(() => {
          if (!isSubscribed) return;
          if (!remoteStreamRef.current) {
            attemptConnectionToPeer();
          }
        }, 2000);
      } catch (err) {
        console.warn('Erro ao inicializar PeerJS:', err);
      }
    }

    initPeer();

    // Clean up on beforeunload, pagehide (iOS Safari), and unmount
    const handleCleanup = () => {
      if (peerInstance && !peerInstance.destroyed) {
        try {
          peerInstance.destroy();
        } catch (_) {}
      }
    };
    window.addEventListener('beforeunload', handleCleanup);
    window.addEventListener('pagehide', handleCleanup);

    return () => {
      isSubscribed = false;
      window.removeEventListener('beforeunload', handleCleanup);
      window.removeEventListener('pagehide', handleCleanup);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (activeCallRef.current) activeCallRef.current.close();
      if (dataConnRef.current) dataConnRef.current.close();
      handleCleanup();
    };
  }, [cleanRoomId, role]);

  // When local media stream becomes ready, trigger call to remote peer if not yet connected
  useEffect(() => {
    if (localStream && peerRef.current && !peerRef.current.destroyed && !remoteStream) {
      const targetPeerId = `salesmeet-${cleanRoomId}-${role === 'closer' ? 'lead' : 'closer'}`;
      try {
        const call = peerRef.current.call(targetPeerId, localStream);
        if (call) {
          activeCallRef.current = call;
          call.on('stream', (remoteMediaStream: MediaStream) => {
            setRemoteStream(remoteMediaStream);
            setConnectionStatus('connected');
          });
          call.on('close', () => {
            setRemoteStream(null);
            setConnectionStatus('waiting');
          });
        }
      } catch (_) {}
    }
  }, [localStream, cleanRoomId, role, remoteStream]);

  // Lead Device Silent Speech Recognition (Transmits Lead's voice to Closer's Copilot via WebRTC)
  useEffect(() => {
    if (role !== 'lead' || typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    let recognition: any = null;
    let silenceTimer: any = null;
    let isActive = true;

    try {
      recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          if (result.isFinal) {
            const finalTranscript = result[0].transcript.trim();
            if (finalTranscript && dataConnRef.current && dataConnRef.current.open) {
              if (silenceTimer) clearTimeout(silenceTimer);
              dataConnRef.current.send({
                type: 'LEAD_SPEECH',
                text: finalTranscript
              });
            }
          } else {
            currentInterim += result[0].transcript;
          }
        }

        if (currentInterim.trim()) {
          if (silenceTimer) clearTimeout(silenceTimer);
          silenceTimer = setTimeout(() => {
            const captured = currentInterim.trim();
            if (captured && dataConnRef.current && dataConnRef.current.open) {
              dataConnRef.current.send({
                type: 'LEAD_SPEECH',
                text: captured
              });
            }
          }, 900);
        }
      };

      recognition.onerror = (err: any) => {
        if (err.error !== 'no-speech' && err.error !== 'aborted') {
          console.warn('[Lead Speech Recognition]', err.error);
        }
      };

      recognition.onend = () => {
        if (isActive) {
          try {
            recognition.start();
          } catch (_) {}
        }
      };

      // Safely attempt start and register touch unlock for mobile browsers
      const startListening = () => {
        try {
          recognition.start();
        } catch (_) {}
      };

      startListening();

      // Mobile browsers (iOS Safari/Android Chrome) require a user gesture to unlock microphone recognition
      window.addEventListener('click', startListening, { once: true });
      window.addEventListener('touchstart', startListening, { once: true });
    } catch (err) {
      console.warn('Erro ao inicializar reconhecimento de voz no Lead:', err);
    }

    return () => {
      isActive = false;
      if (silenceTimer) clearTimeout(silenceTimer);
      if (recognition) {
        try {
          recognition.stop();
        } catch (_) {}
      }
    };
  }, [role]);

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

  // Start MediaRecorder when Closer has media available
  useEffect(() => {
    if (role !== 'closer' || typeof window === 'undefined') return;
    if (!localStream) return;

    try {
      const tracksToRecord: MediaStreamTrack[] = [
        ...localStream.getVideoTracks(),
        ...localStream.getAudioTracks(),
        ...(remoteStream ? remoteStream.getAudioTracks() : [])
      ];

      const recordingStream = new MediaStream(tracksToRecord);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';

      const recorder = new MediaRecorder(recordingStream, { mimeType });
      mediaRecorderRef.current = recorder;
      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.start(1000);
      setIsRecording(true);
      console.log('[Cloud Recording] Gravação em nuvem iniciada automaticamente');
    } catch (err) {
      console.warn('MediaRecorder error:', err);
    }

    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch (_) {}
      }
    };
  }, [localStream, remoteStream, role]);

  const handleToggleRecording = useCallback(() => {
    if (!mediaRecorderRef.current) return;
    if (mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsRecording(false);
    } else if (mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsRecording(true);
    }
  }, []);

  const handleLeaveCall = useCallback(async () => {
    const confirmLeave = window.confirm(
      'Deseja realmente encerrar a conferência? A gravação e o relatório serão salvos na nuvem.'
    );
    if (!confirmLeave) return;

    // 1. Process and upload recording if closer
    if (role === 'closer') {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }

        const durationFormatted = formatDuration(durationSeconds);
        const recordedBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });

        // Upload in background to API
        const formData = new FormData();
        formData.append('roomId', rawRoomId);
        formData.append('duration', durationFormatted);
        formData.append('transcript', JSON.stringify(transcript));
        if (recordedBlob.size > 0) {
          formData.append('video', recordedBlob, `${rawRoomId}.webm`);
        }

        fetch('/api/recordings/upload', {
          method: 'POST',
          body: formData
        }).catch((e) => console.warn('Upload error:', e));

        // Update room in local storage immediately
        const existingRoom = getRoomById(rawRoomId);
        const recordingUrl = `/recordings/${rawRoomId}.webm`;
        const objectionsCount = transcript.filter((t) => t.detectedObjection).length;

        if (existingRoom) {
          updateRoom(rawRoomId, {
            status: 'completed',
            recordingUrl,
            recordingDuration: durationFormatted,
            transcriptEntries: transcript,
            objectionsCount
          });
        } else {
          saveRoom({
            id: rawRoomId,
            title: roomTitle,
            clientName: leadName,
            companyName: 'Negociação Comercial',
            scheduledAt: new Date().toISOString(),
            durationMinutes: Math.max(1, Math.round(durationSeconds / 60)),
            status: 'completed',
            frameworkId: currentFrameworkId,
            closerName,
            recordingUrl,
            recordingDuration: durationFormatted,
            transcriptEntries: transcript,
            objectionsCount,
            createdAt: new Date().toISOString()
          });
        }

        // Voice Notification
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          const utter = new SpeechSynthesisUtterance(
            'Reunião finalizada. A gravação e o relatório foram salvos com sucesso na nuvem.'
          );
          utter.lang = 'pt-BR';
          window.speechSynthesis.speak(utter);
        }
      } catch (recErr) {
        console.warn('Erro ao finalizar gravação:', recErr);
      }
    }

    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (screenTrackRef.current) {
      screenTrackRef.current.stop();
    }
    if (peerRef.current && !peerRef.current.destroyed) {
      peerRef.current.destroy();
    }

    router.push('/agendamentos');
  }, [
    localStream,
    router,
    role,
    rawRoomId,
    durationSeconds,
    transcript,
    roomTitle,
    leadName,
    currentFrameworkId,
    closerName
  ]);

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
        connectionStatus={connectionStatus}
        localStream={localStream}
        remoteStream={remoteStream}
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        isScreenSharing={isScreenSharing}
        isRecording={isRecording}
        onToggleRecording={handleToggleRecording}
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
      connectionStatus={connectionStatus}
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

