import React from 'react';
import { AnimatedSceneImage } from '../components/SceneAtmosphere';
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
    ? (state.progress.unlockedAlchemist ? ASSETS.backgrounds.baseComAlquimista : ASSETS.backgrounds.baseComFerreiro)
    : ASSETS.backgrounds.base;
  const baseScene = unlockedBlacksmith
    ? (state.progress.unlockedAlchemist ? 'base-alchemist' : 'base-blacksmith')
    : 'base';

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
        <AnimatedSceneImage
          scene={baseScene}
          src={baseBg}
          alt={unlockedBlacksmith ? 'Base com Ferreiro' : 'Base'}
          className="base-stage-img"
        />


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

        {state.progress.unlockedAlchemist && (
          <button type="button" className="base-alchemist-npc" onClick={() => gameStore.navigate('alchemist')} aria-label="Alquimista" title="Alquimista">
            {!unlockedBlacksmith && <AnimatedSceneImage scene="alchemist" src={ASSETS.items.alchemist} alt="" className="alchemist-sprite" />}
            <span className="base-hitbox__label">Alquimista</span>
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
