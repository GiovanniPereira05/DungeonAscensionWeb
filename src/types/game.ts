export type EquipmentSlot = 'weapon' | 'helm' | 'chest' | 'legs' | 'boots';

export type ResourceType = 'wood' | 'stone' | 'herb';

export type ScreenId =
  | 'base'
  | 'gathering'
  | 'dungeon'
  | 'floorSelect'
  | 'blacksmith'
  | 'alchemist'
  | 'sacrifice'
  | 'inventory'
  | 'status'
  | 'settings';

export type OverlayId = 'none' | 'map' | 'inventory';

export interface EquipmentStats {
  atk?: number;
  def?: number;
  hp?: number;
  atkSpeedPct?: number;
  critChancePct?: number;
}

export interface EquipmentSlotState {
  level: number;
}

export interface UpgradeCost {
  wood: number;
  stone: number;
  herb: number;
  blood: number;
}

export interface PotionItem {
  id: string;
  name: string;
  quantity: number;
  effect: 'heal' | 'buff' | 'resist';
  power: number;
  durationSec?: number;
}

export interface InventoryState {
  potions: PotionItem[];
  equippedPotions: [string | null, string | null];
  potionCooldownUntil: number;
  potionEffects: { effect: 'buff' | 'resist'; power: number; expiresAt: number }[];
}

export interface MaterialUpgradeState {
  clickLevel: number;
  autoLevel: number;
  capacityLevel: number;
  corruptionLevel: number;
}

export type GatheringUpgradeType = 'click' | 'auto' | 'capacity' | 'corruption';

export interface AscensionUpgradeState {
  level: number;
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  xp: number;
  level: number;
  blood: number;
  runBlood: number;
  deathBloodLossRate: number;
  ascensionCurrency: number;
  equipped: Record<EquipmentSlot, EquipmentSlotState>;
}

export interface ResourcesState {
  wood: number;
  stone: number;
  herb: number;
}

export interface GatheringState {
  activeMaterial: ResourceType;
  capacity: Record<ResourceType, number>;
  upgrades: Record<ResourceType, MaterialUpgradeState>;
}

export interface ProgressState {
  introSeen: boolean;
  currentScreen: ScreenId;
  currentMap: string;
  currentFloor: number;
  highestFloor: number;
  killsInFloor: number;
  autoAdvance: boolean;
  unlockedMaps: string[];
  defeatedBosses: string[];
  unlockedBlacksmith: boolean;
  blacksmithCutscenePending: boolean;
  awaitingNextFloor: boolean;
  unlockedAlchemist: boolean;
  alchemistCutsceneSeen: boolean;
  unlockedRitual: boolean;
  pickedStarterKnife: boolean;
  pickedStarterArmor: boolean;
}

export interface AscensionState {
  upgrades: Record<string, AscensionUpgradeState>;
}

export interface SettingsState {
  musicVolume: number;
  sfxVolume: number;
  language: string;
}

export interface GameState {
  schemaVersion: 1;
  savedAt: number;
  player: PlayerState;
  resources: ResourcesState;
  inventory: InventoryState;
  gathering: GatheringState;
  progress: ProgressState;
  ascension: AscensionState;
  settings: SettingsState;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  title: string;
  spritePath: string;
  spriteWidth: number;
  spriteHeight: number;
  minFloor: number;
  maxFloor: number;
  isBoss: boolean;
  isGatekeeper?: boolean;
  hpMultiplier: number;
  atkMultiplier: number;
  bloodMultiplier: number;
  xpMultiplier: number;
  intentLabel: string;
}

export interface DerivedPlayerStats {
  critChancePct: number;
  maxHp: number;
  atk: number;
  def: number;
  atkIntervalSec: number;
  atkSpeedPct: number;
  xpToNext: number;
  bonusHpEquip: number;
  bonusAtkEquip: number;
  bonusDefEquip: number;
}

export type ToastTone = 'info' | 'gain' | 'warn' | 'unlock';

export interface ToastNotification {
  id: number;
  message: string;
  tone: ToastTone;
}

export interface DamageNumber {
  isCritical?: boolean;
  id: number;
  amount: number;
  offsetX: number;
  isClick: boolean;
}

export interface CombatLogEntry {
  id: number;
  text: string;
  tone: 'player' | 'enemy' | 'event';
}

export interface CombatSnapshot {
  enemyId: string;
  enemyName: string;
  enemyTitle: string;
  enemySpritePath: string;
  enemyIntentLabel: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyAtk: number;
  bloodReward: number;
  xpReward: number;
  isBoss: boolean;
  playerAttackProgress: number;
  enemyAttackProgress: number;
  hitSeq: number;
  enemyAttackSeq: number;
  damageNumbers: DamageNumber[];
}

export interface TickContext {
  dtSec: number;
  now: number;
}
