import React from 'react';
import {
  AnvilIcon,
  BloodDropIcon,
  HerbIcon,
  StoneIcon,
  WoodIcon,
} from '../components/PixelIcons';
import { ASSETS, EQUIPMENT_SLOT_LABELS } from '../data/assets';
import {
  EQUIPMENT_ORDER,
  getEquipmentDisplayName,
  getEquipmentStatsForLevel,
  getEquipmentUpgradeCost,
} from '../data/equipment';
import { canAffordCost } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';
import type { EquipmentStats } from '../types/game';

function formatStatsLine(stats: EquipmentStats): string {
  const parts: string[] = [];
  if (stats.atk) parts.push(`+${stats.atk} ATK`);
  if (stats.def) parts.push(`+${stats.def} DEF`);
  if (stats.hp) parts.push(`+${stats.hp} HP`);
  if (stats.atkSpeedPct) parts.push(`+${stats.atkSpeedPct}% VEL`);
  if (stats.critChancePct) parts.push(`+${stats.critChancePct}% CRÍT`);
  return parts.length > 0 ? parts.join(' · ') : 'Sem bônus';
}

export const BlacksmithScreen: React.FC = () => {
  const { state } = useGameStore();

  return (
    <div className="split-screen">
      {/* Barra Lateral Esquerda */}
      <aside className="grim-left">
        <button
          type="button"
          className="crypt-btn"
          style={{ width: '100%' }}
          onClick={() => gameStore.navigate('base')}
        >
          ← Base
        </button>

        <div>
          <h3 className="grim-section-title">Recursos</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div className="scene-counter-row scene-counter-row--blood">
              <BloodDropIcon size={13} />
              <span>{state.player.blood}</span>
            </div>
            <div className="scene-counter-row scene-counter-row--muted">
              <WoodIcon size={13} />
              <span>{state.resources.wood}/{state.gathering.capacity.wood}</span>
            </div>
            <div className="scene-counter-row scene-counter-row--muted">
              <StoneIcon size={13} />
              <span>{state.resources.stone}/{state.gathering.capacity.stone}</span>
            </div>
            <div className="scene-counter-row scene-counter-row--muted">
              <HerbIcon size={13} />
              <span>{state.resources.herb}/{state.gathering.capacity.herb}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Centro: Forja com os 5 upgrades diretos */}
      <main className="center-arena" style={{ padding: 0 }}>
        <img
          src={
            state.progress.unlockedBlacksmith
              ? ASSETS.backgrounds.baseComFerreiro
              : ASSETS.backgrounds.base
          }
          alt="Forja"
          className="scene-bg pixel-art"
          style={{ filter: 'brightness(0.42) contrast(1.08) saturate(0.8)' }}
        />
        <div className="scene-darkness" />

        <div className="forge-container">
          <header className="forge-header">
            <AnvilIcon active={state.progress.unlockedBlacksmith} size={40} />
            <h2 className="gather-title" style={{ margin: 0 }}>
              Ferreiro
            </h2>
          </header>

          {!state.progress.unlockedBlacksmith ? (
            <p className="gather-sub">
              A forja está fria. Derrote o chefe do Andar 2 para libertar o Ferreiro.
            </p>
          ) : (
            <div className="forge-list">
              {EQUIPMENT_ORDER.map((slot) => {
                const level = state.player.equipped[slot].level;
                const name = getEquipmentDisplayName(slot, level);
                const curStats = getEquipmentStatsForLevel(slot, level);
                const nextStats = getEquipmentStatsForLevel(slot, level + 1);
                const cost = getEquipmentUpgradeCost(slot, level);
                const affordable = canAffordCost(state, cost);

                return (
                  <div key={slot} className="crypt-box forge-row">
                    <div className="forge-row__info">
                      <div className="forge-row__title">
                        <span>{EQUIPMENT_SLOT_LABELS[slot]}</span>
                        <span className="forge-row__lv">Nv. {level}</span>
                      </div>
                      <div className="forge-row__name">{name}</div>
                      <div className="forge-row__stats">
                        <span>{formatStatsLine(curStats)}</span>
                        <span className="forge-row__next">→ {formatStatsLine(nextStats)}</span>
                      </div>
                    </div>

                    <div className="forge-row__costs">
                      {cost.wood > 0 && (
                        <span className={state.resources.wood < cost.wood ? 'cost-miss' : ''}>
                          <WoodIcon size={12} /> {cost.wood}
                        </span>
                      )}
                      {cost.stone > 0 && (
                        <span className={state.resources.stone < cost.stone ? 'cost-miss' : ''}>
                          <StoneIcon size={12} /> {cost.stone}
                        </span>
                      )}
                      {cost.herb > 0 && (
                        <span className={state.resources.herb < cost.herb ? 'cost-miss' : ''}>
                          <HerbIcon size={12} /> {cost.herb}
                        </span>
                      )}
                      {cost.blood > 0 && (
                        <span className={state.player.blood < cost.blood ? 'cost-miss' : 'cost-blood'}>
                          <BloodDropIcon size={12} /> {cost.blood}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className={`crypt-btn ${affordable ? 'crypt-btn--active' : ''}`}
                      disabled={!affordable}
                      onClick={() => gameStore.upgradeEquipment(slot)}
                    >
                      Melhorar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
