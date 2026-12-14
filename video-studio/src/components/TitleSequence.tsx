import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ThemeTokens} from '../themes';

export const TitleSequence: React.FC<{
  theme: ThemeTokens;
  topicTitle: string;
  title: string;
  subtitle: string;
  startFrame?: number;
}> = ({theme, topicTitle, title, subtitle, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - startFrame, fps, config: {damping: 180, stiffness: 120}});
  const opacity = interpolate(frame - startFrame, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 120, top: 70, right: 120, opacity}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, transform: `translateY(${(1 - p) * 16}px)`}}>
        <div style={{width: 10, height: 10, borderRadius: 99, backgroundColor: theme.accent, boxShadow: `0 0 22px ${theme.accent}`}} />
        <div style={{fontFamily: 'Inter, Arial, sans-serif', color: theme.accentBright, fontSize: 22, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase'}}>{topicTitle}</div>
      </div>
      <div style={{marginTop: 14, fontFamily: 'Inter, Arial, sans-serif', color: theme.text, fontSize: 68, lineHeight: 0.98, fontWeight: 800, letterSpacing: '-0.045em', transform: `translateY(${(1 - p) * 22}px) scale(${0.98 + p * 0.02})`, transformOrigin: 'left center'}}>{title}</div>
      <div style={{marginTop: 18, color: theme.muted, fontSize: 26, fontFamily: 'Inter, Arial, sans-serif', transform: `translateY(${(1 - p) * 12}px)`}}>{subtitle}</div>
      <div style={{marginTop: 26, width: 1680, height: 2, background: `linear-gradient(90deg, ${theme.accent}, transparent)`, opacity: 0.8}} />
    </div>
  );
};
