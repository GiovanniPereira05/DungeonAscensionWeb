import React from 'react';
import type { ResourceType } from '../types/game';

export type AmbientScene = 'base' | 'base-blacksmith' | 'base-alchemist' | 'dungeon' | 'alchemist' | `gather-${ResourceType}` | `gather-${ResourceType}-corruption-${number}`;

export const AnimatedSceneImage: React.FC<{
  scene: AmbientScene;
  src: string;
  alt: string;
  className?: string;
}> = ({ scene, src, alt, className = '' }) => {
  return (
    <picture className={`animated-scene-image pixel-art ${className}`} style={scene === 'alchemist' ? undefined : { backgroundImage: `url("${src}")` }}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={src} />
      <img src={scene === 'alchemist' ? src : `/assets/ambient/${scene}.webp`} alt={alt} />
    </picture>
  );
};

export const AmbientDungeonBackdrop: React.FC<{ src: string; alt: string }> = ({ src, alt }) => (
  <div className="ambient-backdrop">
    <div className="ambient-backdrop__art">
      <AnimatedSceneImage scene="dungeon" src={src} alt={alt} className="ambient-backdrop__image" />
    </div>
  </div>
);
