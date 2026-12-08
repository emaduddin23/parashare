import React from 'react';
import { Composition } from 'remotion';
import { ParaShareDemo } from './ParaShareDemo';
import durations from './durations.json';

const TOTAL_FRAMES =
  durations.scene1 +
  durations.scene2 +
  durations.scene3 +
  durations.scene4 +
  durations.scene5 +
  durations.scene6;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ParaShareDemo"
      component={ParaShareDemo}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
