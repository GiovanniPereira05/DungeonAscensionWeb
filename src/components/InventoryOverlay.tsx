import React, { useEffect } from 'react';
import { EQUIPMENT_SLOT_LABELS, RESOURCE_LABELS } from '../data/assets';
import {
  EQUIPMENT_ORDER,
  getEquipmentDisplayName,
  getEquipmentStatsForLevel,
} from '../data/equipment';
import { derivePlayerStats } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';
import type { ResourceType } from '../types/game';
import { BloodDropIcon, ResourcePixelIcon } from './PixelIcons';
import { PotionSlots } from './PotionSlots';

const RESOURCES: ResourceType[] = ['wood', 'stone', 'herb'];

interface InventoryViewProps {
  asModal?: boolean;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ asModal = false }) => {
  const { state } = useGameStore();
  const stats = derivePlayerStats(state);

  return (
    <div
      className={asModal ? 'crypt-box inventory-modal' : 'crypt-box'}
      style={asModal ? undefined : { flex: 1, margin: '1rem', padding: '1rem', overflowY: 'auto' }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '2px solid var(--stone-edge)',
          paddingBottom: '0.5rem',
          marginBottom: '0.8rem',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            margin: 0,
            color: 'var(--bone)',
            fontSize: '1.05rem',
            letterSpacing: '0.06em',
          }}
        >
          INVENTÁRIO
        </h2>
        <div style={{ display: 'flex', gap: '6px' }}>
          {asModal ? (
            <button type="button" className="crypt-btn" onClick={() => gameStore.closeOverlay()}>
              Fechar
            </button>
          ) : (
            <button type="button" className="crypt-btn" onClick={() => gameStore.navigate('base')}>
              Base
            </button>
          )}
        </div>
      </header>

      {/* Atributos derivados */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          fontFamily: 'var(--font-pixel)',
          fontSize: '0.6rem',
          color: 'var(--bone-dim)',
          marginBottom: '0.9rem',
          paddingBottom: '0.6rem',
          borderBottom: '1px solid #242128',
        }}
      >
        <span style={{ color: '#e39696', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <BloodDropIcon size={12} /> {state.player.blood}
        </span>
        <span>
          HP {state.player.hp}/{stats.maxHp}
        </span>
        <span>ATK {stats.atk}</span>
        <span>DEF {stats.def}</span>
        <span>VEL +{stats.atkSpeedPct}%</span>
        <span>CRÍT {stats.critChancePct}%</span>
        <span>NV {state.player.level}</span>
        <span>ASC {state.player.ascensionCurrency}</span>
      </div>

      {/* Materiais com limite independente */}
      <h3 className="grim-section-title">Materiais</h3>
      <div className="inv-grid" style={{ marginBottom: '0.9rem' }}>
        {RESOURCES.map((res) => {
          const cap = state.gathering.capacity[res];
          const qty = state.resources[res];
          const full = qty >= cap;
          return (
            <div key={res} className="inv-slot inv-slot--filled">
              <ResourcePixelIcon resource={res} size={26} />
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '0.54rem', color: 'var(--bone)' }}>
                {RESOURCE_LABELS[res].name}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '0.64rem',
                  color: full ? '#e06c6c' : 'var(--ochre)',
                }}
              >
                {qty}/{cap}
              </span>
            </div>
          );
        })}
      </div>

      {/* 5 Equipamentos (upgrade direto no Ferreiro) */}
      <h3 className="grim-section-title">Equipamentos</h3>
      <div className="inv-grid" style={{ marginBottom: '0.9rem' }}>
        {EQUIPMENT_ORDER.map((slot) => {
          const level = state.player.equipped[slot].level;
          const name = getEquipmentDisplayName(slot, level);
          const itemStats = getEquipmentStatsForLevel(slot, level);
          return (
            <div key={slot} className={`inv-slot ${level > 0 ? 'inv-slot--filled' : ''}`}>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '0.48rem', color: 'var(--bone-dim)' }}>
                {EQUIPMENT_SLOT_LABELS[slot].toUpperCase()} · NV.{level}
              </span>
              <span style={{ fontSize: '0.95rem', color: 'var(--bone)' }}>{name}</span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '0.46rem', color: 'var(--sick-green-hi)' }}>
                {[
                  itemStats.atk ? `+${itemStats.atk} ATK` : '',
                  itemStats.def ? `+${itemStats.def} DEF` : '',
                  itemStats.hp ? `+${itemStats.hp} HP` : '',
                  itemStats.atkSpeedPct ? `+${itemStats.atkSpeedPct}% VEL` : '',
                  itemStats.critChancePct ? `+${itemStats.critChancePct}% CRÍT` : '',
                ]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Poções */}
      <PotionSlots />
      <h3 className="grim-section-title">Poções ({state.inventory.potions.length})</h3>
      {state.inventory.potions.length === 0 ? (
        <div style={{ color: 'var(--ash)', fontFamily: 'var(--font-mono)', fontSize: '1.05rem', padding: '0.4rem 0' }}>
          Nenhuma poção.
        </div>
      ) : (
        <div className="inv-grid">
          {state.inventory.potions.map((potion) => (
            <div key={potion.id} className="inv-slot inv-slot--filled">
              <span style={{ color: 'var(--bone)' }}>{potion.name}</span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: '0.5rem', color: 'var(--ochre)' }}>
                x{potion.quantity}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const InventoryOverlay: React.FC = () => {
  const { overlay } = useGameStore();

  useEffect(() => {
    if (overlay !== 'inventory') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') gameStore.closeOverlay();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlay]);

  if (overlay !== 'inventory') return null;

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Inventário"
      onClick={(e) => {
        if (e.target === e.currentTarget) gameStore.closeOverlay();
      }}
    >
      <InventoryView asModal />
    </div>
  );
};
