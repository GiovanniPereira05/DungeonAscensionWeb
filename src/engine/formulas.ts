import { EQUIPMENT_ORDER, getEquipmentStatsForLevel } from '../data/equipment';
import type {
  DerivedPlayerStats,
  EquipmentSlot,
  EquipmentSlotState,
  GameState,
  UpgradeCost,
} from '../types/game';

/** Limite máximo de progresso offline: 8 horas (em segundos). */
export const MAX_OFFLINE_SEC = 8 * 60 * 60;

/** Cada andar possui 10 inimigos comuns seguidos por 1 chefe. */
export const COMMON_ENEMIES_PER_FLOOR = 10;

/** Todos os mapas possuem 10 andares (10 chefes por mapa). */
export const FLOORS_PER_MAP = 10;

/** Andar cujo chefe desbloqueia o Ferreiro no primeiro mapa. */
export const BLACKSMITH_UNLOCK_FLOOR = 2;

/** Intervalos base de ataque em segundos. */
export const BASE_PLAYER_ATTACK_INTERVAL_SEC = 1.1;
export const BASE_ENEMY_ATTACK_INTERVAL_SEC = 1.75;

export function calcBonusFromEquipment(
  equipped: Record<EquipmentSlot, EquipmentSlotState>,
) {
  let bonusHpEquip = 0;
  let bonusAtkEquip = 0;
  let bonusDefEquip = 0;
  let atkSpeedPct = 0;

  for (const slot of EQUIPMENT_ORDER) {
    const stats = getEquipmentStatsForLevel(slot, equipped[slot]?.level ?? 0);
    bonusHpEquip += stats.hp ?? 0;
    bonusAtkEquip += stats.atk ?? 0;
    bonusDefEquip += stats.def ?? 0;
    atkSpeedPct += stats.atkSpeedPct ?? 0;
  }

  return { bonusHpEquip, bonusAtkEquip, bonusDefEquip, atkSpeedPct };
}

export function calcPlayerAttackInterval(atkSpeedPct: number): number {
  const speedMult = 1 + Math.max(0, atkSpeedPct) / 100;
  return Math.max(0.32, BASE_PLAYER_ATTACK_INTERVAL_SEC / speedMult);
}

/**
 * Sem a armadura simples da Base (chest.level === 0), o jogador começa frágil (70 HP base).
 * Com a armadura simples (chest.level >= 1), soma-se +30 HP de proteção inicial.
 */
export function calcMaxHp(
  level: number,
  bonusHpEquip = 0,
  hasStarterArmor = true,
): number {
  const base = hasStarterArmor ? 82 : 65;
  return base + (level - 1) * 20 + bonusHpEquip;
}

/**
 * Sem a faca inicial da Base (weapon.level === 0), o jogador luta desarmado (ATK bem baixo).
 * Pegando a faca (weapon.level >= 1), ganha força real para enfrentar o Fosso.
 */
export function calcAtk(
  level: number,
  bonusAtkEquip = 0,
  hasStarterKnife = true,
): number {
  const base = hasStarterKnife ? 6 : 2;
  return base + (level - 1) * 3 + bonusAtkEquip;
}

export function calcDef(
  level: number,
  bonusDefEquip = 0,
  hasStarterArmor = true,
): number {
  const base = hasStarterArmor ? 2 : 0;
  return base + (level - 1) * 1 + bonusDefEquip;
}

export function calcDamageTaken(rawDamage: number, def: number): number {
  const safeRaw = Math.max(1, rawDamage);
  const mitigation = Math.max(0, def) / (Math.max(0, def) + 25);
  return Math.max(1, Math.round(safeRaw * (1 - mitigation)));
}

export function calcXpToNext(level: number): number {
  return Math.floor(50 * Math.pow(1.25, Math.max(0, level - 1)));
}

export function calcEnemyMaxHp(floor: number): number {
  return Math.floor(35 * Math.pow(1.18, Math.max(0, floor - 1)));
}

export function calcEnemyAtk(floor: number): number {
  return Math.floor(4 * Math.pow(1.14, Math.max(0, floor - 1)));
}

export function calcBloodReward(floor: number): number {
  return Math.floor(5 * Math.pow(1.15, Math.max(0, floor - 1)));
}

export function calcGatheringUpgradeCost(baseCost: number, upgradeLevel: number): number {
  return Math.floor(baseCost * Math.pow(1.35, Math.max(0, upgradeLevel)));
}

export function canAffordCost(state: GameState, cost: UpgradeCost): boolean {
  return (
    state.resources.wood >= cost.wood &&
    state.resources.stone >= cost.stone &&
    state.resources.herb >= cost.herb &&
    state.player.blood >= cost.blood
  );
}

export function calcAscensionGainFromBosses(defeatedBossesCount: number): number {
  return Math.max(0, Math.floor(defeatedBossesCount));
}

export function calcDeathBloodLoss(
  runBlood: number,
  deathBloodLossRate: number,
): {
  lost: number;
  kept: number;
} {
  const safeRunBlood = Math.max(0, Math.floor(runBlood));
  const rate = Math.min(1, Math.max(0, deathBloodLossRate));
  const lost = Math.floor(safeRunBlood * rate);
  return { lost, kept: safeRunBlood - lost };
}

export function calcOfflineElapsedSec(
  savedAtMs: number,
  nowMs: number,
  maxOfflineSec = MAX_OFFLINE_SEC,
): number {
  if (savedAtMs <= 0 || nowMs <= savedAtMs) return 0;
  return Math.min(maxOfflineSec, Math.floor((nowMs - savedAtMs) / 1000));
}

export function derivePlayerStats(state: GameState): DerivedPlayerStats {
  const { bonusHpEquip, bonusAtkEquip, bonusDefEquip, atkSpeedPct } =
    calcBonusFromEquipment(state.player.equipped);
  const { level } = state.player;
  const hasKnife = state.player.equipped.weapon.level > 0;
  const hasArmor = state.player.equipped.chest.level > 0;
  return {
    maxHp: calcMaxHp(level, bonusHpEquip, hasArmor),
    atk: calcAtk(level, bonusAtkEquip, hasKnife),
    def: calcDef(level, bonusDefEquip, hasArmor),
    atkIntervalSec: calcPlayerAttackInterval(atkSpeedPct),
    atkSpeedPct,
    xpToNext: calcXpToNext(level),
    bonusHpEquip,
    bonusAtkEquip,
    bonusDefEquip,
  };
}
