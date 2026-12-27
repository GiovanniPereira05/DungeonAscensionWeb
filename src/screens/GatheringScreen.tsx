import React, { useState } from 'react';
import { AnimatedSceneImage } from '../components/SceneAtmosphere';
import {
  BloodDropIcon,
  ResourcePixelIcon,
} from '../components/PixelIcons';
import { getGatheringSceneAsset, RESOURCE_LABELS } from '../data/assets';
import { GATHERING_CAPACITY_STEP, MAX_GATHERING_CORRUPTION, getGatheringClickPower, getGatheringRate, getGatheringUpgradeCost, getGatheringUpgradeLevel } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';
import type { GatheringUpgradeType, ResourceType } from '../types/game';

interface FloatingDrop {
  id: number;
  text: string;
  material: ResourceType;
}

const MATERIALS: ResourceType[] = ['wood', 'stone', 'herb'];
const UPGRADE_TYPES: GatheringUpgradeType[] = ['click', 'auto', 'capacity', 'corruption'];
const UPGRADE_LABELS: Record<GatheringUpgradeType, string> = { click: 'Coleta por clique', auto: 'Produção automática', capacity: 'Capacidade', corruption: 'Evolução de corrupção' };
const SCENE_NODES: Record<ResourceType, { left: string; top: string; width: string; height: string }> = {
  wood: { left: '40%', top: '43%', width: '19%', height: '34%' },
  stone: { left: '41%', top: '60%', width: '19%', height: '20%' },
  herb: { left: '44%', top: '59%', width: '15%', height: '23%' },
};

export const GatheringScreen: React.FC = () => {
  const { state } = useGameStore();
  const [drops, setDrops] = useState<FloatingDrop[]>([]);

  const active = state.gathering.activeMaterial;
  const upg = state.gathering.upgrades[active];
  const cap = state.gathering.capacity[active];
  const currentQty = state.resources[active];
  const isFull = currentQty >= cap;
  const meta = RESOURCE_LABELS[active];
  const upgradeValues: Record<GatheringUpgradeType, string> = {
    click: `${getGatheringClickPower(upg)} → ${getGatheringClickPower(upg) + 1} / clique`,
    auto: `${getGatheringRate(upg).toFixed(1)} → ${(getGatheringRate(upg) + 0.2).toFixed(1)} /s`,
    capacity: `${cap} → ${cap + GATHERING_CAPACITY_STEP}`,
    corruption: upg.corruptionLevel >= MAX_GATHERING_CORRUPTION ? 'Estágio máximo' : `Estágio ${upg.corruptionLevel} → ${upg.corruptionLevel + 1}`,
  };

  const handleGather = (material: ResourceType) => {
    const gained = gameStore.gatherActiveMaterial(material);
    if (gained <= 0) return;
    const id = Date.now() + Math.random();
    setDrops((prev) => [...prev.slice(-6), { id, text: `+${gained}`, material }]);
    window.setTimeout(() => {
      setDrops((prev) => prev.filter((d) => d.id !== id));
    }, 720);
  };

  return (
    <div className="split-screen">
      {/* Barra Lateral Esquerda */}
      <aside className="grim-left gathering-sidebar">
        <button
          type="button"
          className="crypt-btn"
          style={{ width: '100%' }}
          onClick={() => gameStore.navigate('base')}
        >
          ← Base
        </button>

        <div>
          <h3 className="grim-section-title">Sangue</h3>
          <div className="scene-counter-row scene-counter-row--blood" style={{ marginBottom: '0.5rem' }}>
            <BloodDropIcon size={14} />
            <span>{state.player.blood}</span>
          </div>

          <h3 className="grim-section-title">Melhorias de {meta.name}</h3>
          <div className="gather-upgrades">
            {UPGRADE_TYPES.map((type) => {
              const cost = getGatheringUpgradeCost(meta.baseCost, upg, type);
              return (
                <div key={type} className="gather-upgrades__row">
                  <strong>{UPGRADE_LABELS[type]}</strong>
                  <span>Nv. {getGatheringUpgradeLevel(upg, type)} · {upgradeValues[type]}</span>
                  <button type="button" className="crypt-btn crypt-btn--blood" disabled={state.player.blood < cost || (type === 'corruption' && upg.corruptionLevel >= MAX_GATHERING_CORRUPTION)}
                    onClick={() => gameStore.purchaseGatheringUpgrade(active, type)}>
                    {type === 'corruption' && upg.corruptionLevel >= MAX_GATHERING_CORRUPTION ? 'Máximo' : `Melhorar · ${cost} sangue`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <h3 className="grim-section-title">Materiais</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {MATERIALS.map((mat) => {
              const isSelected = mat === active;
              const matCap = state.gathering.capacity[mat];
              const matQty = state.resources[mat];
              const matFull = matQty >= matCap;
              return (
                <button
                  key={mat}
                  type="button"
                  className={`crypt-btn gather-mat-btn ${isSelected ? 'crypt-btn--active' : ''}`}
                  onClick={() => gameStore.setActiveMaterial(mat)}
                >
                  <span className="gather-mat-btn__left">
                    <ResourcePixelIcon resource={mat} size={16} />
                    <span>{RESOURCE_LABELS[mat].name}</span>
                  </span>
                  <span style={{ color: matFull ? '#e06c6c' : undefined }}>
                    {matQty}/{matCap}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <main className="center-arena gather-scene" style={{ padding: 0 }}>
        <div className="gather-scene__art">
          <AnimatedSceneImage scene={upg.corruptionLevel ? `gather-${active}-corruption-${upg.corruptionLevel}` : `gather-${active}`} src={getGatheringSceneAsset(active, upg.corruptionLevel)} alt={`Câmara de ${meta.name}`} className="gather-scene__image" />
            <button
              type="button"
              className="gather-scene__node"
              style={{ ...SCENE_NODES[active], transform: `scale(${1 + upg.corruptionLevel * 0.2})`, transformOrigin: 'center bottom' }}
              aria-label={`Coletar ${meta.name}`}
              title={`Coletar ${meta.name}`}
              onClick={() => handleGather(active)}
            />
          {drops.filter((drop) => drop.material === active).map((drop) => (
            <span key={drop.id} className="gather-drop-float" style={{ left: SCENE_NODES[drop.material].left, top: SCENE_NODES[drop.material].top }}>
              {drop.text}
            </span>
          ))}
        </div>
        <div className="gather-scene__caption">
          <h2 className="gather-title">{meta.name}</h2>
          <p className="gather-sub">{meta.corruptedDesc}</p>
          <div className="gather-stock-line" style={{ color: isFull ? '#e06c6c' : undefined }}>
            {currentQty}/{cap} · {isFull ? 'CHEIO' : `${getGatheringRate(upg).toFixed(1)}/s`}
          </div>
        </div>
      </main>
    </div>
  );
};
