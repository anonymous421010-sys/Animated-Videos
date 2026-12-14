export type ThemeId = 'solar' | 'stars' | 'deep-space' | 'exploration';

export type ThemeTokens = {
  id: ThemeId;
  name: string;
  accent: string;
  accentBright: string;
  accentSoft: string;
  background: string;
  backgroundRaised: string;
  text: string;
  muted: string;
  telemetry: string;
  particle: string;
};

export const BASE_SYSTEM = {
  width: 1920,
  height: 1080,
  fps: 30,
  safe: {left: 120, right: 1800, top: 84, bottom: 930},
  typography: {
    display: 'Inter, Arial, sans-serif',
    telemetry: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  motion: {
    easeOut: [0.16, 1, 0.3, 1] as const,
    cameraPush: [1, 1.045] as const,
    captionLeadFrames: 2,
  },
} as const;

export const TOPIC_THEMES: Record<ThemeId, ThemeTokens> = {
  solar: {
    id: 'solar', name: 'Warm Amber', accent: '#F59E0B', accentBright: '#FDE68A', accentSoft: '#78350F',
    background: '#090D16', backgroundRaised: '#151A27', text: '#FFF7E6', muted: '#B6B7C4',
    telemetry: '#FDBA74', particle: '#FDE68A',
  },
  stars: {
    id: 'stars', name: 'Stellar Gold', accent: '#FBBF24', accentBright: '#FEF3C7', accentSoft: '#713F12',
    background: '#0B1020', backgroundRaised: '#182039', text: '#FFFBEA', muted: '#B8C1D8',
    telemetry: '#FCD34D', particle: '#FFFFFF',
  },
  'deep-space': {
    id: 'deep-space', name: 'Violet Void', accent: '#A855F7', accentBright: '#E9D5FF', accentSoft: '#581C87',
    background: '#050508', backgroundRaised: '#151024', text: '#FBF7FF', muted: '#B8B0C9',
    telemetry: '#C084FC', particle: '#DDD6FE',
  },
  exploration: {
    id: 'exploration', name: 'Mission Cyan', accent: '#38BDF8', accentBright: '#CFFAFE', accentSoft: '#164E63',
    background: '#061121', backgroundRaised: '#10283B', text: '#ECFEFF', muted: '#A8C7D4',
    telemetry: '#67E8F9', particle: '#BAE6FD',
  },
};

export const themeFor = (themeId: string | undefined): ThemeTokens =>
  TOPIC_THEMES[(themeId as ThemeId) ?? 'solar'] ?? TOPIC_THEMES.solar;
