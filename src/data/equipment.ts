import type { EquipmentSlot, EquipmentStats, UpgradeCost } from '../types/game';

export const EQUIPMENT_ORDER: EquipmentSlot[] = [
  'weapon',
  'helm',
  'chest',
  'legs',
  'boots',
];

interface EquipmentTierDef {
  minLevel: number;
  name: string;
}

const SLOT_TIERS: Record<EquipmentSlot, EquipmentTierDef[]> = {
  weapon: [
    { minLevel: 0, name: 'Lâmina Quebrada' },
    { minLevel: 1, name: 'Faca Enferrujada' },
    { minLevel: 5, name: 'Espada de Ferro' },
    { minLevel: 10, name: 'Lâmina do Carcereiro' },
    { minLevel: 15, name: 'Montante do Fosso' },
    { minLevel: 25, name: 'Espada Sombria' },
  ],
  helm: [
    { minLevel: 0, name: 'Capuz Rasgado' },
    { minLevel: 1, name: 'Elmo Amassado' },
    { minLevel: 5, name: 'Elmo de Ferro' },
    { minLevel: 10, name: 'Viseira do Carcereiro' },
    { minLevel: 15, name: 'Máscara do Fosso' },
    { minLevel: 25, name: 'Coroa Sombria' },
  ],
  chest: [
    { minLevel: 0, name: 'Trapilho Sujo' },
    { minLevel: 1, name: 'Gibão de Couro' },
    { minLevel: 5, name: 'Peitoral de Ferro' },
    { minLevel: 10, name: 'Couraça do Carcereiro' },
    { minLevel: 15, name: 'Armadura do Fosso' },
    { minLevel: 25, name: 'Cota Sombria' },
  ],
  legs: [
    { minLevel: 0, name: 'Calça Puída' },
    { minLevel: 1, name: 'Calça de Couro' },
    { minLevel: 5, name: 'Grevas de Ferro' },
    { minLevel: 10, name: 'Perneiras do Carcereiro' },
    { minLevel: 15, name: 'Calça do Fosso' },
    { minLevel: 25, name: 'Grevas Sombrias' },
  ],
  boots: [
    { minLevel: 0, name: 'Faixas Velhas' },
    { minLevel: 1, name: 'Botas de Couro' },
    { minLevel: 5, name: 'Botas com Pregos' },
    { minLevel: 10, name: 'Botas do Carcereiro' },
    { minLevel: 15, name: 'Coturnos do Fosso' },
    { minLevel: 25, name: 'Botas Sombrias' },
  ],
};

const BASE_COSTS: Record<EquipmentSlot, UpgradeCost> = {
  weapon: { wood: 8, stone: 4, herb: 0, blood: 5 },
  helm: { wood: 4, stone: 8, herb: 0, blood: 4 },
  chest: { wood: 4, stone: 10, herb: 0, blood: 6 },
  legs: { wood: 6, stone: 8, herb: 0, blood: 5 },
  boots: { wood: 6, stone: 2, herb: 6, blood: 5 },
};

const COST_GROWTH = 1.35;

export function getEquipmentDisplayName(slot: EquipmentSlot, level: number): string {
  const tiers = SLOT_TIERS[slot];
  let name = tiers[0].name;
  for (const tier of tiers) {
    if (level >= tier.minLevel) {
      name = tier.name;
    }
  }
  return name;
}

export function getEquipmentStatsForLevel(
  slot: EquipmentSlot,
  level: number,
): EquipmentStats {
  const lv = Math.max(0, Math.floor(level));
  if (lv === 0) return {};

  switch (slot) {
    case 'weapon':
      return { atk: lv * 3 };
    case 'helm':
      return { def: Math.floor(lv * 1.2) || 1, hp: lv * 8 };
    case 'chest':
      return { hp: lv * 18, def: Math.floor(lv * 1.5) || 1 };
    case 'legs':
      return { hp: lv * 12, def: lv };
    case 'boots':
      return { def: Math.max(1, Math.floor(lv * 0.8)), atkSpeedPct: lv * 3 };
  }
}

export function getEquipmentUpgradeCost(
  slot: EquipmentSlot,
  currentLevel: number,
): UpgradeCost {
  const base = BASE_COSTS[slot];
  const factor = Math.pow(COST_GROWTH, Math.max(0, currentLevel));
  return {
    wood: base.wood > 0 ? Math.floor(base.wood * factor) : 0,
    stone: base.stone > 0 ? Math.floor(base.stone * factor) : 0,
    herb: base.herb > 0 ? Math.floor(base.herb * factor) : 0,
    blood: base.blood > 0 ? Math.floor(base.blood * factor) : 0,
  };
}
