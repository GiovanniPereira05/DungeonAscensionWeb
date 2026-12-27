import React, { useState } from 'react';
import { ASSETS, EQUIPMENT_SLOT_LABELS, SIDEBAR_REGIONS } from '../data/assets';
import {
  EQUIPMENT_ORDER,
  getEquipmentDisplayName,
  getEquipmentStatsForLevel,
} from '../data/equipment';
import { derivePlayerStats } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';
import type { EquipmentSlot } from '../types/game';

export const RightSidebar: React.FC = () => {
  const { state, overlay, hasNotifications } = useGameStore();
  const [hoveredSlot, setHoveredSlot] = useState<EquipmentSlot | null>(null);

  if (overlay === 'map') return null;

  const stats = derivePlayerStats(state);
  const hpPct =
    stats.maxHp > 0 ? Math.max(0, Math.min(100, (state.player.hp / stats.maxHp) * 100)) : 0;
  const xpPct =
    stats.xpToNext > 0
      ? Math.max(0, Math.min(100, (state.player.xp / stats.xpToNext) * 100))
      : 0;

  return (
    <aside className="sidebar-dock" aria-label="Personagem">
      <div className="sidebar-sprite-frame">
        <img
          src={ASSETS.hud.sidebarRight}
          alt="Barra lateral"
          className="sidebar-sprite-img pixel-art"
        />

        {/* Barra de HP */}
        <div
          className="hud-bar-overlay"
          style={SIDEBAR_REGIONS.hpBar}
          title={`HP ${state.player.hp}/${stats.maxHp}`}
        >
          <div className="hud-bar-fill hud-bar-fill--hp" style={{ width: `${hpPct}%` }} />
          <span key={state.player.hp} className="hud-hp-flash" aria-hidden="true" />
          <span className="hud-bar-label">
            {state.player.hp}/{stats.maxHp}
          </span>
        </div>

        {/* Barra de XP / Nível */}
        <div
          className="hud-bar-overlay"
          style={SIDEBAR_REGIONS.xpBar}
          title={`Nível ${state.player.level} · XP ${state.player.xp}/${stats.xpToNext}`}
        >
          <div className="hud-bar-fill hud-bar-fill--xp" style={{ width: `${xpPct}%` }} />
          <span className="hud-bar-label">
            NV.{state.player.level} · {state.player.xp}/{stats.xpToNext}
          </span>
        </div>

        {/* 5 Slots: Arma, Elmo, Peitoral, Calça, Botas (com nível de upgrade) */}
        {EQUIPMENT_ORDER.map((slot) => {
          const level = state.player.equipped[slot].level;
          const label = EQUIPMENT_SLOT_LABELS[slot];
          const displayName = getEquipmentDisplayName(slot, level);
          const itemStats = getEquipmentStatsForLevel(slot, level);
          const isHovered = hoveredSlot === slot;

          return (
            <button
              key={slot}
              type="button"
              className={`hud-slot-hitbox ${level > 0 ? 'hud-slot-hitbox--equipped' : ''}`}
              style={SIDEBAR_REGIONS.slots[slot]}
              onMouseEnter={() => setHoveredSlot(slot)}
              onMouseLeave={() => setHoveredSlot(null)}
              onClick={() => {
                if (state.progress.unlockedBlacksmith) {
                  gameStore.navigate('blacksmith');
                }
              }}
              aria-label={`${label} nível ${level}: ${displayName}`}
            >
              {level > 0 && <span className="hud-slot-lv-badge">+{level}</span>}

              {isHovered && (
                <div className="hud-slot-tooltip">
                  <h4 className="hud-slot-tooltip__title">
                    {label} · Nv.{level}
                  </h4>
                  <p className="hud-slot-tooltip__meta">{displayName}</p>
                  <div className="hud-slot-tooltip__stats">
                    {itemStats.atk ? <span>+{itemStats.atk} ATK</span> : null}
                    {itemStats.def ? <span>+{itemStats.def} DEF</span> : null}
                    {itemStats.hp ? <span>+{itemStats.hp} HP</span> : null}
                    {itemStats.atkSpeedPct ? <span>+{itemStats.atkSpeedPct}% VEL</span> : null}
                  {itemStats.critChancePct ? <span>+{itemStats.critChancePct}% CRÍT</span> : null}
                    {level === 0 && (
                      <span style={{ color: 'var(--bone-dim)' }}>Sem bônus ainda</span>
                    )}
                  </div>
                </div>
              )}
            </button>
          );
        })}

        {/* Botão Mapa */}
        <button
          type="button"
          className="hud-sprite-btn"
          style={SIDEBAR_REGIONS.buttons.map}
          onClick={() => gameStore.setOverlay('map')}
          aria-label="Mapa"
          title="Mapa"
        >
          {(hasNotifications.gathering ||
            hasNotifications.blacksmith ||
            hasNotifications.ritual) && <span className="notif-dot hud-sprite-btn__dot" />}
        </button>

        {/* Botão Inventário */}
        <button
          type="button"
          className={`hud-sprite-btn ${
            overlay === 'inventory' ? 'hud-sprite-btn--active' : ''
          }`}
          style={SIDEBAR_REGIONS.buttons.inventory}
          onClick={() => gameStore.setOverlay('inventory')}
          aria-label="Inventário"
          title="Inventário"
        />
      </div>
    </aside>
  );
};
