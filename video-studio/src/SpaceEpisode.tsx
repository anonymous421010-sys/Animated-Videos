import React from 'react';
import {AbsoluteFill, Audio, Easing, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type {Episode, EpisodeScene} from './types';
import {BASE_SYSTEM, themeFor} from './themes';
import {ComparisonVisual} from './components/ComparisonVisual';
import {DocumentaryCaptions} from './components/DocumentaryCaptions';
import {SubtopicChapter} from './components/SubtopicChapter';
import {TelemetryCard} from './components/TelemetryCard';
import {TitleSequence} from './components/TitleSequence';

const Starfield: React.FC<{themeId: string}> = ({themeId}) => {
  const theme = themeFor(themeId);
  const frame = useCurrentFrame();
  return (
    <svg width={BASE_SYSTEM.width} height={BASE_SYSTEM.height} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity: 0.7}}>
      <defs>
        <radialGradient id="space-vignette" cx="50%" cy="40%" r="72%"><stop offset="0" stopColor={theme.accent} stopOpacity="0.12" /><stop offset="0.7" stopColor={theme.background} stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></radialGradient>
        <pattern id="telemetry-grid" width="96" height="96" patternUnits="userSpaceOnUse"><path d="M 96 0 L 0 0 0 96" fill="none" stroke={theme.accent} strokeOpacity="0.06" strokeWidth="1" /></pattern>
      </defs>
      <rect width="1920" height="1080" fill={theme.background} />
      <rect width="1920" height="1080" fill="url(#telemetry-grid)" />
      <rect width="1920" height="1080" fill="url(#space-vignette)" />
      {Array.from({length: 48}, (_, i) => {
        const x = 90 + ((i * 277) % 1740);
        const y = 170 + ((i * 149) % 700);
        const pulse = 0.28 + 0.22 * Math.sin(frame / (22 + i % 7) + i);
        return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 2.4 : 1.2} fill={theme.particle} opacity={Math.max(0.08, pulse)} />;
      })}
    </svg>
  );
};

const FallbackVisual: React.FC<{themeId: string; scene: EpisodeScene}> = ({themeId, scene}) => {
  const theme = themeFor(themeId);
  const frame = useCurrentFrame();
  const x = 960 + Math.sin(frame / 40) * 65;
  const y = 570 + Math.cos(frame / 52) * 22;
  return (
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{position: 'absolute', inset: 0}}>
      <defs><radialGradient id="fallback-orb"><stop offset="0" stopColor={theme.accentBright} /><stop offset="0.4" stopColor={theme.accent} /><stop offset="1" stopColor={theme.accentSoft} /></radialGradient></defs>
      <ellipse cx={x + 28} cy={y + 32} rx="260" ry="92" fill="#000" opacity="0.35" transform={`rotate(-12 ${x} ${y})`} />
      <circle cx={x} cy={y} r="190" fill="url(#fallback-orb)" opacity="0.94" />
      <ellipse cx={x} cy={y} rx="292" ry="65" fill="none" stroke={theme.accentBright} strokeWidth="18" opacity="0.68" transform={`rotate(-12 ${x} ${y})`} />
      <ellipse cx={x} cy={y} rx="330" ry="86" fill="none" stroke={theme.accent} strokeWidth="5" opacity="0.42" transform={`rotate(-12 ${x} ${y})`} />
      <text x={960} y={855} textAnchor="middle" fill={theme.muted} fontFamily="ui-monospace,monospace" fontSize="20" letterSpacing="4">B-ROLL PENDING · {scene.title.toUpperCase()}</text>
    </svg>
  );
};

const SceneVisual: React.FC<{episode: Episode; scene: EpisodeScene}> = ({episode, scene}) => {
  const theme = themeFor(episode.themeId);
  const frame = useCurrentFrame();
  const broll = scene.brollAvailable && scene.brollFile ? scene.brollFile : undefined;
  const zoom = interpolate(frame, [0, scene.durationInFrames], [1, 1.045], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(...BASE_SYSTEM.motion.easeOut)});
  return (
    <AbsoluteFill style={{background: theme.background}}>
      {broll ? <Loop durationInFrames={scene.brollDurationInFrames ?? 360}><OffthreadVideo src={staticFile(`broll/${broll}`)} muted volume={0} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: 'saturate(1.08) contrast(1.05)'}} /></Loop> : <FallbackVisual themeId={episode.themeId} scene={scene} />}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${theme.background}cc 0%, transparent 34%, ${theme.background}66 70%, ${theme.background}ee 100%)`}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 72% 44%, ${theme.accent}18, transparent 38%)`, mixBlendMode: 'screen'}} />
      <TitleSequence theme={theme} topicTitle={episode.topicTitle} title={episode.subtopicTitle} subtitle={episode.subtitle} />
      <SubtopicChapter theme={theme} number={1} title={scene.title} />
      {scene.telemetry && <div style={{position: 'absolute', top: 360, right: 120, display: 'flex', flexDirection: 'column', gap: 14}}>{scene.telemetry.map((item, index) => <TelemetryCard key={item.label} theme={theme} {...item} index={index} />)}</div>}
      {scene.comparison && <div style={{position: 'absolute', left: 190, top: 350, width: 690, padding: 20, borderRadius: 24, background: `${theme.background}b8`, border: `1px solid ${theme.accent}55`}}><ComparisonVisual theme={theme} {...scene.comparison} /></div>}
      <DocumentaryCaptions theme={theme} cues={scene.captions} />
    </AbsoluteFill>
  );
};

export const SpaceEpisode: React.FC<Episode> = (episode) => (
  <AbsoluteFill style={{backgroundColor: themeFor(episode.themeId).background, fontFamily: BASE_SYSTEM.typography.display}}>
    <Starfield themeId={episode.themeId} />
    {episode.scenes.map((scene) => <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationInFrames} name={scene.title}><SceneVisual episode={episode} scene={scene} /><Audio src={staticFile(scene.audioFile)} /></Sequence>)}
  </AbsoluteFill>
);
