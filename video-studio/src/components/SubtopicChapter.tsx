import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ThemeTokens} from '../themes';

export const SubtopicChapter: React.FC<{theme: ThemeTokens; number: number; title: string; startFrame?: number}> = ({theme, number, title, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - startFrame, fps, config: {damping: 190}});
  const out = interpolate(frame - startFrame, [Math.max(0, 140), 170], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 120, bottom: 125, display: 'flex', alignItems: 'center', gap: 16, opacity: p * out, transform: `translateX(${(1 - p) * -28}px)`}}>
      <div style={{width: 54, height: 54, borderRadius: 16, display: 'grid', placeItems: 'center', color: theme.background, background: theme.accent, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 800, fontSize: 18}}>{String(number).padStart(2, '0')}</div>
      <div style={{color: theme.text, fontFamily: 'Inter, Arial, sans-serif', fontWeight: 700, fontSize: 25}}>{title}</div>
    </div>
  );
};
