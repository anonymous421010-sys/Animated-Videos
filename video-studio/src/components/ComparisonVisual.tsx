import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {ThemeTokens} from '../themes';

export const ComparisonVisual: React.FC<{
  theme: ThemeTokens;
  left: string;
  right: string;
  leftValue: number;
  rightValue: number;
  unit: string;
}> = ({theme, left, right, leftValue, rightValue, unit}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 28, fps, config: {damping: 180, stiffness: 100}});
  const max = Math.max(leftValue, rightValue, 1);
  const leftRadius = 34 + 130 * Math.sqrt(leftValue / max) * p;
  const rightRadius = 34 + 130 * Math.sqrt(rightValue / max) * p;
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 70, height: 340, padding: '20px 30px 0', opacity: p}}>
      {[{name: left, value: leftValue, radius: leftRadius, color: theme.accent}, {name: right, value: rightValue, radius: rightRadius, color: theme.accentBright}].map((item) => (
        <div key={item.name} style={{width: 250, height: 320, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end'}}>
          <div style={{width: item.radius * 2, height: item.radius * 2, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, #FFFFFFaa, ${item.color} 24%, ${theme.accentSoft} 100%)`, border: `2px solid ${item.color}`, boxShadow: `0 0 38px ${item.color}88`, transform: `scale(${interpolate(p, [0, 1], [0.55, 1])})`}} />
          <div style={{marginTop: 16, color: theme.text, fontFamily: 'Inter, Arial, sans-serif', fontSize: 22, fontWeight: 700, textAlign: 'center'}}>{item.name}</div>
          <div style={{marginTop: 5, color: theme.muted, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 14}}>{item.value} · {unit}</div>
        </div>
      ))}
    </div>
  );
};
