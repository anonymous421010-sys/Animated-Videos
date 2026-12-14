import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ThemeTokens} from '../themes';

export const TelemetryCard: React.FC<{
  theme: ThemeTokens;
  label: string;
  value: string;
  meter: number;
  index?: number;
}> = ({theme, label, value, meter, index = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 16 - index * 8, fps, config: {damping: 170}});
  const width = interpolate(p, [0, 1], [0, Math.max(0.08, Math.min(1, meter))], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{width: 430, padding: '20px 22px', borderRadius: 18, border: `1px solid ${theme.accent}55`, background: `linear-gradient(135deg, ${theme.backgroundRaised}ee, ${theme.background}cc)`, boxShadow: `0 18px 45px ${theme.background}88`, opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
      <div style={{fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 15, letterSpacing: '0.13em', textTransform: 'uppercase', color: theme.muted}}>{label}</div>
      <div style={{marginTop: 8, fontFamily: 'Inter, Arial, sans-serif', fontSize: 30, fontWeight: 750, color: theme.text}}>{value}</div>
      <div style={{marginTop: 16, height: 7, borderRadius: 99, background: '#FFFFFF16', overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${width * 100}%`, borderRadius: 99, background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.telemetry})`, boxShadow: `0 0 18px ${theme.accent}`}} />
      </div>
    </div>
  );
};
