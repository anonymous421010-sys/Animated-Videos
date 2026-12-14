import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {CaptionCue} from '../types';
import type {ThemeTokens} from '../themes';

export const DocumentaryCaptions: React.FC<{theme: ThemeTokens; cues: CaptionCue[]}> = ({theme, cues}) => {
  const frame = useCurrentFrame();
  const cue = cues.find((item) => frame >= item.startFrame && frame < item.endFrame);
  if (!cue) return null;
  const cueProgress = interpolate(frame, [cue.startFrame, cue.endFrame], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const activeWord = cue.words.findIndex((word) => frame >= word.startFrame && frame < word.endFrame);
  return (
    <div style={{position: 'absolute', left: 260, right: 260, bottom: 38, minHeight: 64, padding: '14px 26px', borderRadius: 18, background: `${theme.background}ee`, border: `1px solid ${theme.accent}66`, boxShadow: `0 10px 30px ${theme.background}99`, color: theme.text, fontFamily: 'Inter, Arial, sans-serif', fontSize: 25, fontWeight: 600, textAlign: 'center', opacity: Math.min(1, cueProgress * 8, (1 - cueProgress) * 8 + 1)}}>
      {cue.words.map((word, index) => <span key={`${word.word}-${index}`} style={{color: index === activeWord ? theme.accentBright : theme.text, textShadow: index === activeWord ? `0 0 18px ${theme.accent}` : 'none', marginRight: 8}}>{word.word}</span>)}
    </div>
  );
};
