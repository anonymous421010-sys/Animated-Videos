export type CaptionWord = {word: string; startFrame: number; endFrame: number};
export type CaptionCue = {text: string; startFrame: number; endFrame: number; words: CaptionWord[]};

export type EpisodeScene = {
  id: string;
  kind: 'hook' | 'concept' | 'comparison' | 'takeaway';
  title: string;
  narration: string;
  startFrame: number;
  durationInFrames: number;
  brollFile?: string;
  brollAvailable?: boolean;
  brollDurationInFrames?: number;
  audioFile: string;
  audioMode: 'edge-tts' | 'elevenlabs' | 'offline-fallback';
  captions: CaptionCue[];
  telemetry?: {label: string; value: string; meter: number}[];
  comparison?: {left: string; right: string; leftValue: number; rightValue: number; unit: string};
};

export type Episode = {
  topicId: string;
  topicTitle: string;
  themeId: string;
  subtopicId: string;
  subtopicTitle: string;
  subtitle: string;
  durationInFrames: number;
  audioFile: string;
  audioMode: 'edge-tts' | 'elevenlabs' | 'offline-fallback';
  scenes: EpisodeScene[];
};
