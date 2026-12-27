import React from 'react';
import { BloodDropIcon } from '../components/PixelIcons';
import { ASSETS } from '../data/assets';
import { getCommonEnemiesPerFloor } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const DungeonScreen: React.FC = () => {
  const { state, isDungeonPaused, combat } = useGameStore();
  const floor = state.progress.currentFloor;
  const kills = state.progress.killsInFloor;
  const enemiesPerFloor = getCommonEnemiesPerFloor(floor);
  const floorSteps = Array.from({ length: enemiesPerFloor }, (_, i) => enemiesPerFloor - 1 - i);
  const isBossWave = Boolean(combat?.isBoss);
  const enemyHpPct =
    combat && combat.enemyMaxHp > 0
      ? Math.max(0, Math.min(100, (combat.enemyHp / combat.enemyMaxHp) * 100))
      : 100;

  return (
    <div className="split-screen">
      {/* Barra Lateral Esquerda minimalista: torre vertical de 10 inimigos + boss maior no topo */}
      <aside className="grim-left grim-left--dungeon">
        <button
          type="button"
          className="crypt-btn"
          style={{ width: '100%' }}
          onClick={() => gameStore.navigate('base')}
        >
          ← Sair
        </button>

        <div className="dungeon-floor-label">Andar {floor}</div>

        <div
          className="floor-tower"
          aria-label={`Progresso do andar ${floor}: ${
            isBossWave ? 'chefe' : `${kills} de ${enemiesPerFloor}`
          }`}
        >
          {/* Retângulo maior no topo = Boss */}
          <div
            className={`floor-block floor-block--boss ${
              isBossWave ? 'floor-block--current-boss' : ''
            }`}
            title="Chefe"
          />

          {/* 10 retângulos verticais (subindo de baixo para o topo até o Boss) */}
          {floorSteps.map((stepIdx) => {
            const cleared = kills > stepIdx;
            const current = !isBossWave && kills === stepIdx;
            return (
              <div
                key={stepIdx}
                className={`floor-block ${cleared ? 'floor-block--cleared' : ''} ${
                  current ? 'floor-block--current' : ''
                }`}
              />
            );
          })}
        </div>

        <div className="dungeon-left-controls">
          <button
            type="button"
            className={`crypt-btn ${isDungeonPaused ? 'crypt-btn--blood' : ''}`}
            style={{ width: '100%' }}
            onClick={() => gameStore.toggleDungeonPause()}
          >
            {isDungeonPaused ? 'Retomar' : 'Pausar'}
          </button>

          <button
            type="button"
            className={`crypt-btn ${state.progress.autoAdvance ? 'crypt-btn--active' : ''}`}
            style={{ width: '100%' }}
            onClick={() => gameStore.toggleAutoAdvance()}
          >
            Auto: {state.progress.autoAdvance ? 'ON' : 'OFF'}
          </button>

          <div className="scene-counter-row scene-counter-row--blood" style={{ justifyContent: 'center', marginTop: '2px' }}>
            <BloodDropIcon size={12} />
            <span>{state.player.blood}</span>
            <span className="scene-counter-row--muted">+{state.player.runBlood}</span>
          </div>
        </div>
      </aside>

      {/* Centro minimalista: apenas cenário, barra de HP e inimigo clicável */}
      <main className="center-arena" style={{ padding: 0 }}>
        <img
          src={ASSETS.backgrounds.fossoDosCarcereiros}
          alt="Fosso dos Carcereiros"
          className="scene-bg scene-bg--dungeon pixel-art"
        />
        <div className="scene-darkness" />
        <div className="torch-aura torch-aura--left" />
        <div className="torch-aura torch-aura--right" />

        {combat && (
          <div className="dungeon-enemy-stage">
            {isDungeonPaused && <div className="paused-banner">PAUSADO</div>}

            <div className="enemy-header">
                <div className={`enemy-name ${isBossWave ? 'enemy-name--boss' : ''}`}>
                  {isBossWave && <span className="enemy-name__boss-label">Chefe</span>}
                  <strong>{combat.enemyName}</strong>
                  <span className="enemy-name__title">{combat.enemyTitle}</span>
                </div>
              <div className={`enemy-hp-bar ${isBossWave ? 'enemy-hp-bar--boss' : ''}`}>
                <div className="enemy-hp-fill" style={{ width: `${enemyHpPct}%` }} />
              </div>
            </div>

            <div className="enemy-sprite-wrap">
              <button
                type="button"
                className="enemy-click-btn"
                onClick={() => gameStore.clickEnemy()}
                disabled={isDungeonPaused}
                aria-label="Atacar inimigo"
              >
                <div
                  key={`atk-${combat.enemyAttackSeq}`}
                  className={combat.enemyAttackSeq > 0 ? 'enemy-lunge' : ''}
                  style={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}
                >
                  <img
                    key={`hit-${combat.hitSeq}`}
                    src={combat.enemySpritePath}
                    alt="Inimigo"
                    className={`enemy-sprite-img pixel-art ${
                      combat.hitSeq > 0 ? 'enemy-hurt-shake' : ''
                    }`}
                  />
                </div>
              </button>

              {combat.damageNumbers.map((dmg) => (
                <span
                  key={dmg.id}
                  className={`damage-float ${dmg.isClick ? 'damage-float--click' : ''} ${dmg.isCritical ? 'damage-float--critical' : ''}`}
                  style={{ marginLeft: `${dmg.offsetX}px` }}
                >
                  {dmg.isCritical ? 'CRÍT! ' : ''}-{dmg.amount}
                </span>
              ))}
            </div>
          </div>
        )}
        {state.progress.awaitingNextFloor && (
          <button type="button" className="crypt-btn" onClick={() => gameStore.advanceToNextFloor()}>
            Subir ao próximo andar
          </button>
        )}
      </main>
    </div>
  );
};
