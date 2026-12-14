import React from 'react';
import {Composition} from 'remotion';
import {SpaceEpisode} from './SpaceEpisode';
import type {Episode} from './types';
import episode from './data/episode.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="SpaceEpisode"
    component={SpaceEpisode}
    durationInFrames={(episode as Episode).durationInFrames}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={episode as Episode}
  />
);
