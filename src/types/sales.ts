export type Role = 'closer' | 'lead';

export interface ObjectionCounter {
  validation: string;
  question: string;
  trapToAvoid: string;
  proTip: string;
}

export interface Objection {
  id: string;
  title: string;
  category: 'price' | 'timing' | 'competitor' | 'decision_maker' | 'trust' | 'need';
  triggers: string[];
  counterStrategy: ObjectionCounter;
}

export interface FrameworkStage {
  id: string;
  title: string;
  description: string;
  keyQuestions: string[];
  checklistItems: string[];
  detectedTriggerKeywords?: string[];
}

export interface Framework {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stages: FrameworkStage[];
  isDefault?: boolean;
}

export interface ScheduledRoom {
  id: string;
  title: string;
  clientName: string;
  clientEmail?: string;
  companyName: string;
  dealValue?: number;
  scheduledAt: string; // ISO string
  durationMinutes: number;
  status: 'scheduled' | 'live' | 'completed' | 'canceled';
  frameworkId: string;
  closerName: string;
  notes?: string;
  createdAt: string;
  recordingUrl?: string;
  recordingDuration?: string;
  transcriptEntries?: TranscriptEntry[];
  objectionsCount?: number;
}

export interface TranscriptEntry {
  id: string;
  speaker: 'closer' | 'lead';
  text: string;
  timestamp: string;
  detectedObjection?: Objection;
  stageAdvancement?: string;
}

export interface CopilotNudge {
  id: string;
  type: 'objection' | 'framework' | 'buying_signal' | 'warning';
  title: string;
  subtitle: string;
  details?: ObjectionCounter;
  recommendedQuestion?: string;
  timestamp: string;
}

export interface SpeechAnalysisResult {
  detectedObjection?: Objection;
  isStageAdvanced: boolean;
  nextStageId?: string;
  nextStageTitle?: string;
  recommendedQuestion?: string;
  buyingSignalDetected?: string;
  confidence: number;
  matchedKeywords: string[];
}

