import type { GameState } from '../types/game';

export const APP_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1 as const;
export const STORAGE_KEY = 'dungeon_ascension_save_v1';
export const BACKUP_STORAGE_KEY = 'dungeon_ascension_save_v1_backup';

export const INITIAL_MATERIAL_CAPACITY = 100;

export function createInitialState(): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: 0,
    player: {
      hp: 100,
      maxHp: 100,
      xp: 0,
      level: 1,
      blood: 0,
      runBlood: 0,
      deathBloodLossRate: 0.35,
      ascensionCurrency: 0,
      equipped: {
        weapon: { level: 0 },
        helm: { level: 0 },
        chest: { level: 0 },
        legs: { level: 0 },
        boots: { level: 0 },
      },
    },
    resources: {
      wood: 0,
      stone: 0,
      herb: 0,
    },
    inventory: {
      potions: [],
      equippedPotions: [null, null],
      potionCooldownUntil: 0,
      potionEffects: [],
    },
    gathering: {
      activeMaterial: 'wood',
      capacity: {
        wood: INITIAL_MATERIAL_CAPACITY,
        stone: INITIAL_MATERIAL_CAPACITY,
        herb: INITIAL_MATERIAL_CAPACITY,
      },
      upgrades: {
        wood: { clickLevel: 0, autoLevel: 0, capacityLevel: 0, corruptionLevel: 0 },
        stone: { clickLevel: 0, autoLevel: 0, capacityLevel: 0, corruptionLevel: 0 },
        herb: { clickLevel: 0, autoLevel: 0, capacityLevel: 0, corruptionLevel: 0 },
      },
    },
    progress: {
      introSeen: false,
      currentScreen: 'base',
      currentMap: 'fosso_dos_carcereiros',
      currentFloor: 1,
      highestFloor: 1,
      killsInFloor: 0,
      autoAdvance: true,
      unlockedMaps: ['fosso_dos_carcereiros'],
      defeatedBosses: [],
      unlockedBlacksmith: false,
      blacksmithCutscenePending: false,
      awaitingNextFloor: false,
      unlockedAlchemist: false,
      alchemistCutsceneSeen: false,
      unlockedRitual: false,
      pickedStarterKnife: false,
      pickedStarterArmor: false,
    },
    ascension: {
      upgrades: {},
    },
    settings: {
      musicVolume: 1,
      sfxVolume: 1,
      language: 'pt-BR',
    },
  };
}
