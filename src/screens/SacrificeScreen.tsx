import React from 'react';
import { AscensionRuneIcon, SacrificeDoorSprite } from '../components/PixelIcons';
import { calcAscensionGainFromBosses } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const SacrificeScreen: React.FC = () => {
  const { state } = useGameStore();
  const bossCount = state.progress.defeatedBosses.length;
  const projectedGain = calcAscensionGainFromBosses(bossCount);

  return (
    <div
      className="center-arena"
      style={{
        width: '100%',
        background: 'radial-gradient(circle at 50% 48%, rgba(110, 14, 22, 0.28) 0%, #050406 68%)',
      }}
    >
      <SacrificeDoorSprite unlocked={state.progress.unlockedRitual} height={150} />
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          color: '#d97a73',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          margin: '0.6rem 0 0.25rem',
          fontSize: '1.15rem',
        }}
      >
        Altar de Sacrifício
      </h2>
      <p
        style={{
          color: 'var(--bone-dim)',
          fontSize: '1.1rem',
          maxWidth: '400px',
          textAlign: 'center',
          margin: '0 0 0.9rem',
        }}
      >
        {state.progress.unlockedRitual
          ? 'A pedra sedenta aguarda o sacrifício da run.'
          : 'O selo rúnico ainda se recusa a ceder.'}
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          fontFamily: 'var(--font-pixel)',
          fontSize: '0.6rem',
          color: 'var(--ochre)',
          marginBottom: '1.25rem',
        }}
      >
        <span>CHEFES: {bossCount}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <AscensionRuneIcon size={13} /> +{projectedGain}
        </span>
      </div>

      <button type="button" className="crypt-btn" onClick={() => gameStore.navigate('base')}>
        ← Base
      </button>
    </div>
  );
};
