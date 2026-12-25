import React from 'react';
import {
  BloodDropIcon,
  HerbIcon,
  StoneIcon,
  WoodIcon,
} from '../components/PixelIcons';
import { ASSETS } from '../data/assets';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const BaseScreen: React.FC = () => {
  const { state } = useGameStore();
  const {
    unlockedBlacksmith,
    unlockedRitual,
    pickedStarterKnife,
    pickedStarterArmor,
  } = state.progress;

  const baseBg = unlockedBlacksmith
    ? ASSETS.backgrounds.baseComFerreiro
    : ASSETS.backgrounds.base;

  return (
    <div className="base-scene">
      {/* Contadores discretos no canto superior esquerdo */}
      <div className="scene-counters">
        <div className="scene-counter-row scene-counter-row--blood">
          <BloodDropIcon size={14} />
          <span>{state.player.blood}</span>
          {state.player.runBlood > 0 && (
            <span className="scene-counter-row--muted">(+{state.player.runBlood})</span>
          )}
        </div>
        <div className="scene-counter-row scene-counter-row--muted">
          <WoodIcon size={13} /> {state.resources.wood}
          <StoneIcon size={13} /> {state.resources.stone}
          <HerbIcon size={13} /> {state.resources.herb}
        </div>
      </div>

      {/* Palco 16:9 exato preservando toda a sala e hitboxes alinhadas ao sprite */}
      <div className="base-stage-frame">
        <img
          src={baseBg}
          alt={unlockedBlacksmith ? 'Base com Ferreiro' : 'Base'}
          className="base-stage-img pixel-art"
        />

        <div className="base-torch-glow base-torch-glow--left" aria-hidden="true" />
        <div className="base-torch-glow base-torch-glow--right" aria-hidden="true" />

        {/* Itens iniciais abandonados na sala na primeira visita */}
        {!pickedStarterArmor && (
          <button
            type="button"
            className="base-starter-item base-starter-item--armor"
            onClick={() => gameStore.pickupStarterArmor()}
            aria-label="Pegar armadura simples"
          >
            <img
              src={ASSETS.items.starterArmor}
              alt="Armadura simples"
              className="base-starter-img pixel-art"
            />
          </button>
        )}

        {!pickedStarterKnife && (
          <button
            type="button"
            className="base-starter-item base-starter-item--knife"
            onClick={() => gameStore.pickupStarterKnife()}
            aria-label="Pegar faca"
          >
            <img
              src={ASSETS.items.starterKnife}
              alt="Faca"
              className="base-starter-img pixel-art"
            />
          </button>
        )}

        {/* Hitbox direta sobre o Ferreiro (quando desbloqueado) */}
        {unlockedBlacksmith && (
          <button
            type="button"
            className="base-hitbox base-hitbox--blacksmith"
            onClick={() => gameStore.navigate('blacksmith')}
            aria-label="Ferreiro"
          >
            <span className="base-hitbox__label">Ferreiro</span>
          </button>
        )}

        {/* Hitbox direta sobre a porta de madeira com correntes e cadeado à direita */}
        <button
          type="button"
          className={`base-hitbox base-hitbox--door ${
            unlockedRitual ? 'base-hitbox--door-open' : ''
          }`}
          onClick={() => gameStore.navigate('sacrifice')}
          aria-label="Porta do Sacrifício"
        >
          <span className="base-hitbox__label">
            {unlockedRitual ? 'Altar de Sacrifício' : 'Porta Selada'}
          </span>
        </button>
      </div>
    </div>
  );
};
