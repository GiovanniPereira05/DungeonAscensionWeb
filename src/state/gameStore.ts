import { EQUIPMENT_SLOT_LABELS, RESOURCE_LABELS } from '../data/assets';
import { POTION_COOLDOWN_SEC, POTION_RECIPES } from '../data/potions';
import { FIRST_FLOOR_BOSS, getEnemyForFloor } from '../data/enemies';
import {
  EQUIPMENT_ORDER,
  getEquipmentDisplayName,
  getEquipmentUpgradeCost,
} from '../data/equipment';
import {
  getEnemyAttackInterval,
  BLACKSMITH_UNLOCK_FLOOR,
  calcAtk,
  calcBloodReward,
  calcBonusFromEquipment,
  calcDamageTaken,
  calcDeathBloodLoss,
  calcDef,
  calcEnemyAtk,
  calcEnemyMaxHp,
  calcEnemyXpReward,
  getGatheringUpgradeCost,
  getGatheringRate,
  getGatheringClickPower,
  GATHERING_CAPACITY_STEP,
  MAX_GATHERING_CORRUPTION,
  calcMaxHp,
  calcOfflineElapsedSec,
  calcPlayerAttackInterval,
  calcXpToNext,
  canAffordCost,
  FLOORS_PER_MAP,
  getCommonEnemiesPerFloor,
} from '../engine/formulas';
import { TickEngine } from '../engine/tickEngine';
import type {
  CombatSnapshot,
  CombatLogEntry,
  EquipmentSlot,
  EquipmentSlotState,
  GameState,
  GatheringUpgradeType,
  MaterialUpgradeState,
  OverlayId,
  ResourceType,
  ScreenId,
  TickContext,
  ToastNotification,
  ToastTone,
} from '../types/game';
import {
  BACKUP_STORAGE_KEY,
  createInitialState,
  INITIAL_MATERIAL_CAPACITY,
  SCHEMA_VERSION,
  STORAGE_KEY,
} from './initialState';

export interface StoreSnapshot {
  state: GameState;
  overlay: OverlayId;
  isDungeonPaused: boolean;
  combat: CombatSnapshot | null;
  combatLog: CombatLogEntry[];
  toasts: ToastNotification[];
  hasNotifications: {
    gathering: boolean;
    blacksmith: boolean;
    ritual: boolean;
  };
}

type Listener = () => void;

const AUTO_SAVE_INTERVAL_SEC = 10;
const DAMAGE_NUM_DURATION_MS = 650;

function readSlotLevel(val: unknown): EquipmentSlotState {
  if (val && typeof val === 'object') {
    const rawLevel = (val as Record<string, unknown>).level;
    if (typeof rawLevel === 'number' && Number.isFinite(rawLevel)) {
      return { level: Math.max(0, Math.floor(rawLevel)) };
    }
    // Save antigo tinha item equipado como objeto (sem level) -> converte para Nv. 1
    return { level: 1 };
  }
  return { level: 0 };
}

function normalizeGatheringUpgrade(value: unknown, capacity: number): MaterialUpgradeState {
  const raw = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const level = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : fallback;
  const legacyLevel = level(raw.level, 0);
  return {
    clickLevel: level(raw.clickLevel, legacyLevel),
    autoLevel: level(raw.autoLevel, legacyLevel),
    capacityLevel: level(raw.capacityLevel, Math.max(0, Math.floor((capacity - INITIAL_MATERIAL_CAPACITY) / GATHERING_CAPACITY_STEP))),
    corruptionLevel: Math.min(MAX_GATHERING_CORRUPTION, level(raw.corruptionLevel, 0)),
  };
}

function normalizeSave(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Record<string, unknown>;
  if (parsed.schemaVersion !== SCHEMA_VERSION) return null;

  const fallback = createInitialState();
  const rawPlayer = (parsed.player ?? {}) as Record<string, unknown>;
  const rawEquipped = (rawPlayer.equipped ?? {}) as Record<string, unknown>;
  const rawResources = (parsed.resources ?? {}) as Record<string, unknown>;
  const rawInventory = parsed.inventory as Record<string, unknown> | undefined;
  const rawGathering = (parsed.gathering ?? {}) as Record<string, unknown>;
  const rawCapacity = (rawGathering.capacity ?? {}) as Record<string, unknown>;
  const rawUpgrades = (rawGathering.upgrades ?? {}) as Record<string, unknown>;
  const rawProgress = (parsed.progress ?? {}) as Record<string, unknown>;
  const rawAscension = (parsed.ascension ?? {}) as Record<string, unknown>;
  const rawSettings = (parsed.settings ?? {}) as Record<string, unknown>;

  const capOrDefault = (val: unknown): number =>
    typeof val === 'number' && val > 0 ? Math.floor(val) : INITIAL_MATERIAL_CAPACITY;

  const unlockedRitual =
    typeof rawProgress.unlockedRitual === 'boolean'
      ? rawProgress.unlockedRitual
      : Boolean(rawProgress.unlockedSacrificeDoor);

  const legacyScreen = rawProgress.currentScreen;
  const currentScreen: ScreenId =
    typeof legacyScreen === 'string' ? (legacyScreen as ScreenId) : 'base';

  const weaponSlot = readSlotLevel(rawEquipped.weapon);
  const chestSlot = readSlotLevel(rawEquipped.chest ?? rawEquipped.torso);
  const pickedStarterKnife =
    typeof rawProgress.pickedStarterKnife === 'boolean'
      ? rawProgress.pickedStarterKnife
      : weaponSlot.level > 0;
  const pickedStarterArmor =
    typeof rawProgress.pickedStarterArmor === 'boolean'
      ? rawProgress.pickedStarterArmor
      : chestSlot.level > 0;

  return {
    schemaVersion: SCHEMA_VERSION,
    savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
    player: {
      hp: typeof rawPlayer.hp === 'number' ? rawPlayer.hp : fallback.player.hp,
      maxHp: typeof rawPlayer.maxHp === 'number' ? rawPlayer.maxHp : fallback.player.maxHp,
      xp: typeof rawPlayer.xp === 'number' ? rawPlayer.xp : fallback.player.xp,
      level: typeof rawPlayer.level === 'number' ? Math.max(1, rawPlayer.level) : fallback.player.level,
      blood: typeof rawPlayer.blood === 'number' ? rawPlayer.blood : 0,
      runBlood: typeof rawPlayer.runBlood === 'number' ? rawPlayer.runBlood : 0,
      deathBloodLossRate:
        typeof rawPlayer.deathBloodLossRate === 'number' ? rawPlayer.deathBloodLossRate : 0.35,
      ascensionCurrency:
        typeof rawPlayer.ascensionCurrency === 'number' ? rawPlayer.ascensionCurrency : 0,
      equipped: {
        weapon: weaponSlot,
        helm: readSlotLevel(rawEquipped.helm),
        chest: chestSlot,
        legs: readSlotLevel(rawEquipped.legs),
        boots: readSlotLevel(rawEquipped.boots),
      },
    },
    resources: {
      wood: typeof rawResources.wood === 'number' ? rawResources.wood : 0,
      stone: typeof rawResources.stone === 'number' ? rawResources.stone : 0,
      herb: typeof rawResources.herb === 'number' ? rawResources.herb : 0,
    },
    inventory: {
      potions: Array.isArray(rawInventory?.potions)
        ? (rawInventory.potions as GameState['inventory']['potions'])
        : [],
      equippedPotions: Array.isArray(rawInventory?.equippedPotions)
        ? [0, 1].map((i) => POTION_RECIPES.some((p) => p.id === (rawInventory.equippedPotions as unknown[])[i])
          ? (rawInventory.equippedPotions as string[])[i] : null) as [string | null, string | null]
        : [null, null],
      potionCooldownUntil: typeof rawInventory?.potionCooldownUntil === 'number' ? rawInventory.potionCooldownUntil : 0,
      potionEffects: Array.isArray(rawInventory?.potionEffects) ? rawInventory.potionEffects as GameState['inventory']['potionEffects'] : [],
    },
    gathering: {
      activeMaterial:
        rawGathering.activeMaterial === 'stone' || rawGathering.activeMaterial === 'herb'
          ? rawGathering.activeMaterial
          : 'wood',
      capacity: {
        wood: capOrDefault(rawCapacity.wood),
        stone: capOrDefault(rawCapacity.stone),
        herb: capOrDefault(rawCapacity.herb),
      },
      upgrades: {
        wood: normalizeGatheringUpgrade(rawUpgrades.wood, capOrDefault(rawCapacity.wood)),
        stone: normalizeGatheringUpgrade(rawUpgrades.stone, capOrDefault(rawCapacity.stone)),
        herb: normalizeGatheringUpgrade(rawUpgrades.herb, capOrDefault(rawCapacity.herb)),
      },
    },
    progress: {
      introSeen: Boolean(rawProgress.introSeen),
      currentScreen,
      currentMap:
        typeof rawProgress.currentMap === 'string'
          ? rawProgress.currentMap
          : fallback.progress.currentMap,
      currentFloor:
        typeof rawProgress.currentFloor === 'number'
          ? Math.max(1, Math.floor(rawProgress.currentFloor))
          : 1,
      highestFloor:
        typeof rawProgress.highestFloor === 'number'
          ? Math.max(1, Math.floor(rawProgress.highestFloor))
          : 1,
      killsInFloor:
        typeof rawProgress.killsInFloor === 'number'
          ? Math.max(0, Math.floor(rawProgress.killsInFloor))
          : 0,
      autoAdvance:
        typeof rawProgress.autoAdvance === 'boolean' ? rawProgress.autoAdvance : true,
      unlockedMaps: Array.isArray(rawProgress.unlockedMaps)
        ? (rawProgress.unlockedMaps as string[])
        : fallback.progress.unlockedMaps,
      defeatedBosses: Array.isArray(rawProgress.defeatedBosses)
        ? (rawProgress.defeatedBosses as string[])
        : [],
      unlockedBlacksmith: Boolean(rawProgress.unlockedBlacksmith),
      blacksmithCutscenePending: Boolean(rawProgress.blacksmithCutscenePending),
      awaitingNextFloor: Boolean(rawProgress.awaitingNextFloor),
      unlockedAlchemist: Boolean(rawProgress.unlockedAlchemist),
      alchemistCutsceneSeen: Boolean(rawProgress.alchemistCutsceneSeen),
      unlockedRitual,
      pickedStarterKnife,
      pickedStarterArmor,
    },
    ascension: {
      upgrades: {
        ...((rawAscension.upgrades ?? rawPlayer.ascensionUpgrades ?? {}) as GameState['ascension']['upgrades']),
      },
    },
    settings: {
      musicVolume:
        typeof rawSettings.musicVolume === 'number' ? rawSettings.musicVolume : 1,
      sfxVolume:
        typeof rawSettings.sfxVolume === 'number' ? rawSettings.sfxVolume : 1,
      language:
        typeof rawSettings.language === 'string' ? rawSettings.language : 'pt-BR',
    },
  };
}

class GameStore {
  private state: GameState;
  private overlay: OverlayId = 'none';
  private isDungeonPaused = false;
  private combat: CombatSnapshot | null = null;
  private combatLog: CombatLogEntry[] = [];
  private nextLogId = 1;
  private toasts: ToastNotification[] = [];
  private nextDmgId = 1;
  private listeners = new Set<Listener>();
  private snapshot: StoreSnapshot;
  private tickEngine: TickEngine;
  private saveAccumulatorSec = 0;
  private resourceFrac: Record<ResourceType, number> = {
    wood: 0,
    stone: 0,
    herb: 0,
  };

  constructor() {
    this.state = this.loadFromStorage();
    this.recomputeMaxHp();
    if (this.state.progress.currentScreen === 'dungeon' && !this.state.progress.awaitingNextFloor) {
      this.spawnCurrentEnemy();
    }
    this.snapshot = this.buildSnapshot();
    this.tickEngine = new TickEngine({
      intervalMs: 100,
      onTick: (ctx) => this.handleTick(ctx),
    });
  }

  public startEngine(): void {
    this.tickEngine.start();
  }

  public stopEngine(): void {
    this.tickEngine.stop();
    this.saveToStorage(false);
  }

  public getSnapshot = (): StoreSnapshot => this.snapshot;

  public getState = (): GameState => this.state;

  public subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private buildSnapshot(): StoreSnapshot {
    const { blood } = this.state.player;
    const canUpgradeAnyMaterial = (['wood', 'stone', 'herb'] as ResourceType[]).some((mat) => {
      return (['click', 'auto', 'capacity'] as GatheringUpgradeType[]).some((type) =>
        blood >= getGatheringUpgradeCost(RESOURCE_LABELS[mat].baseCost, this.state.gathering.upgrades[mat], type));
    });

    const canUpgradeAnyEquipment =
      this.state.progress.unlockedBlacksmith &&
      EQUIPMENT_ORDER.some((slot) =>
        canAffordCost(
          this.state,
          getEquipmentUpgradeCost(slot, this.state.player.equipped[slot].level),
        ),
      );

    return {
      state: this.state,
      overlay: this.overlay,
      isDungeonPaused: this.isDungeonPaused,
      combat: this.combat,
      combatLog: this.combatLog,
      toasts: this.toasts,
      hasNotifications: {
        gathering: canUpgradeAnyMaterial,
        blacksmith: canUpgradeAnyEquipment,
        ritual: this.state.progress.unlockedRitual,
      },
    };
  }

  private emit(): void {
    this.snapshot = this.buildSnapshot();
    this.listeners.forEach((l) => l());
  }

  public notify(_message: string, _tone: ToastTone = 'info'): void {
    this.emit();
  }

  private recomputeMaxHp(): void {
    const { bonusHpEquip } = calcBonusFromEquipment(this.state.player.equipped);
    const maxHp = calcMaxHp(this.state.player.level, bonusHpEquip);
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        maxHp,
        hp: Math.min(this.state.player.hp, maxHp),
      },
    };
  }

  private spawnCurrentEnemy(): void {
    const floor = this.state.progress.currentFloor;
    const isBoss = this.state.progress.killsInFloor >= getCommonEnemiesPerFloor(floor);
    const def = isBoss && floor === 1
      ? FIRST_FLOOR_BOSS
      : getEnemyForFloor(isBoss ? 10 : floor);
    const bossHpMultiplier = floor === 1 ? 1.25 : 2.2;
    const bossAtkMultiplier = floor === 1 ? 0.75 : 1.5;
    const enemyMaxHp = Math.floor(calcEnemyMaxHp(floor) * def.hpMultiplier * (isBoss ? bossHpMultiplier : 1));
    const enemyAtk = Math.floor(calcEnemyAtk(floor) * def.atkMultiplier * (isBoss ? bossAtkMultiplier : 1));
    const bloodReward = Math.floor(calcBloodReward(floor) * def.bloodMultiplier * (isBoss ? 2 : 1));
    const xpReward = Math.floor(calcEnemyXpReward(floor) * def.xpMultiplier * (isBoss ? 2 : 1));

    this.combat = {
      enemyId: def.id,
      enemyName: def.name,
      enemyTitle: def.title,
      enemySpritePath: def.spritePath,
      enemyIntentLabel: def.intentLabel,
      enemyHp: enemyMaxHp,
      enemyMaxHp,
      enemyAtk,
      bloodReward,
      xpReward,
      isBoss,
      playerAttackProgress: 0,
      enemyAttackProgress: 0,
      hitSeq: 0,
      enemyAttackSeq: 0,
      damageNumbers: [],
    };
  }

  private pushDamageNumber(amount: number, isClick: boolean, isCritical: boolean): void {
    if (!this.combat) return;
    const id = this.nextDmgId++;
    const offsetX = Math.floor(Math.random() * 56) - 28;
    this.combat = {
      ...this.combat,
      hitSeq: this.combat.hitSeq + 1,
      damageNumbers: [
        ...this.combat.damageNumbers.slice(-8),
        { id, amount, offsetX, isClick, isCritical },
      ],
    };
    window.setTimeout(() => {
      if (!this.combat) return;
      this.combat = {
        ...this.combat,
        damageNumbers: this.combat.damageNumbers.filter((d) => d.id !== id),
      };
      this.emit();
    }, DAMAGE_NUM_DURATION_MS);
  }

  private logCombat(text: string, tone: CombatLogEntry['tone']): void {
    this.combatLog = [{ id: this.nextLogId++, text, tone }, ...this.combatLog].slice(0, 40);
  }

  private applyDamageToEnemy(rawDamage: number, isClick: boolean): void {
    if (!this.combat || this.state.progress.currentScreen !== 'dungeon' || this.isDungeonPaused || this.state.progress.blacksmithCutscenePending) {
      return;
    }
    const { critChancePct } = calcBonusFromEquipment(this.state.player.equipped);
    const isCritical = Math.random() * 100 < critChancePct;
    const attackBuff = this.state.inventory.potionEffects.find((e) => e.effect === 'buff' && e.expiresAt > Date.now());
    const dmg = Math.max(1, Math.round(rawDamage * (1 + (attackBuff?.power ?? 0) / 100) * (isCritical ? 1.5 : 1)));
    this.logCombat(`${isCritical ? 'Crítico' : 'Ataque'} em ${this.combat.enemyName}: ${Math.min(dmg, this.combat.enemyHp)} de dano.`, 'player');
    this.pushDamageNumber(dmg, isClick, isCritical);

    const remaining = this.combat.enemyHp - dmg;
    if (remaining > 0) {
      this.combat = { ...this.combat, enemyHp: remaining };
      this.emit();
      return;
    }

    this.handleEnemyDefeated();
  }

  public clickEnemy(): void {
    if (this.state.progress.currentScreen !== 'dungeon' || this.isDungeonPaused || !this.combat) {
      return;
    }
    const { bonusAtkEquip } = calcBonusFromEquipment(this.state.player.equipped);
    const atk = calcAtk(this.state.player.level, bonusAtkEquip);
    this.applyDamageToEnemy(atk, true);
  }

  private handleEnemyDefeated(): void {
    if (!this.combat) return;
    const defeated = this.combat;
    this.logCombat(`${defeated.enemyName} foi derrotado.`, 'event');
    const prevFloor = this.state.progress.currentFloor;
    let nextXp = this.state.player.xp + defeated.xpReward;
    let nextLevel = this.state.player.level;
    let leveledUp = false;

    while (nextXp >= calcXpToNext(nextLevel)) {
      nextXp -= calcXpToNext(nextLevel);
      nextLevel += 1;
      leveledUp = true;
    }

    const { bonusHpEquip } = calcBonusFromEquipment(this.state.player.equipped);
    const nextMaxHp = calcMaxHp(nextLevel, bonusHpEquip);
    const nextHp = leveledUp ? nextMaxHp : this.state.player.hp;

    let nextFloor = prevFloor;
    let nextHighestFloor = this.state.progress.highestFloor;
    let nextKills = this.state.progress.killsInFloor;
    const nextDefeatedBosses = [...this.state.progress.defeatedBosses];
    let unlockedBlacksmith = this.state.progress.unlockedBlacksmith;
    let blacksmithCutscenePending = this.state.progress.blacksmithCutscenePending;
    let awaitingNextFloor = false;
    let gainedAsc = 0;

    if (defeated.isBoss) {
      const bossKey = `${this.state.progress.currentMap}_floor_${prevFloor}`;
      if (!nextDefeatedBosses.includes(bossKey)) {
        nextDefeatedBosses.push(bossKey);
        gainedAsc = 1;
      }
      if (!unlockedBlacksmith && this.state.progress.currentMap === 'fosso_dos_carcereiros' && prevFloor === BLACKSMITH_UNLOCK_FLOOR) {
        unlockedBlacksmith = true;
        blacksmithCutscenePending = true;
      }
      if (prevFloor < FLOORS_PER_MAP) nextHighestFloor = Math.max(nextHighestFloor, prevFloor + 1);
      if (this.state.progress.autoAdvance && prevFloor < FLOORS_PER_MAP) {
        nextFloor = prevFloor + 1;
        nextKills = 0;
        if (nextFloor > nextHighestFloor) nextHighestFloor = nextFloor;
      } else {
        nextKills = 0;
        awaitingNextFloor = prevFloor < FLOORS_PER_MAP;
      }
    } else {
      nextKills += 1;
    }

    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        hp: nextHp,
        maxHp: nextMaxHp,
        level: nextLevel,
        xp: nextXp,
        runBlood: this.state.player.runBlood + defeated.bloodReward,
        ascensionCurrency: this.state.player.ascensionCurrency + gainedAsc,
      },
      progress: {
        ...this.state.progress,
        currentFloor: nextFloor,
        highestFloor: nextHighestFloor,
        killsInFloor: nextKills,
        defeatedBosses: nextDefeatedBosses,
        unlockedBlacksmith,
        blacksmithCutscenePending,
        awaitingNextFloor,
      },
    };

    if (awaitingNextFloor) this.combat = null;
    else this.spawnCurrentEnemy();

    if (leveledUp || defeated.isBoss) {
      this.saveToStorage(false);
    }

    this.emit();
  }

  public completeAlchemistCutscene(): void {
    if (!this.state.progress.unlockedAlchemist || this.state.progress.alchemistCutsceneSeen) return;
    this.state = {
      ...this.state,
      progress: { ...this.state.progress, alchemistCutsceneSeen: true },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public completeBlacksmithCutscene(): void {
    if (!this.state.progress.blacksmithCutscenePending) return;
    const previousMaxHp = this.state.player.maxHp;
    const equipped = { ...this.state.player.equipped };
    for (const slot of EQUIPMENT_ORDER) {
      if (equipped[slot].level === 0) equipped[slot] = { level: 1 };
    }
    this.state = {
      ...this.state,
      player: { ...this.state.player, equipped },
      progress: {
        ...this.state.progress,
        blacksmithCutscenePending: false,
        pickedStarterKnife: true,
        pickedStarterArmor: true,
      },
    };
    this.recomputeMaxHp();
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        hp: Math.min(this.state.player.maxHp, this.state.player.hp + Math.max(0, this.state.player.maxHp - previousMaxHp)),
      },
    };
    if (this.state.progress.currentScreen === 'dungeon') {
      this.navigate('base');
      return;
    }
    this.saveToStorage(false);
    this.emit();
  }

  public advanceToNextFloor(): void {
    if (!this.state.progress.awaitingNextFloor || this.state.progress.currentScreen !== 'dungeon') return;
    const floor = Math.min(FLOORS_PER_MAP, this.state.progress.currentFloor + 1);
    this.state = {
      ...this.state,
      progress: {
        ...this.state.progress,
        currentFloor: floor,
        highestFloor: Math.max(this.state.progress.highestFloor, floor),
        killsInFloor: 0,
        awaitingNextFloor: false,
      },
    };
    this.spawnCurrentEnemy();
    this.saveToStorage(false);
    this.emit();
  }

  /** Coleta a faca simples abandonada na Base (eleva weapon de Nv. 0 → Nv. 1). */
  public pickupStarterKnife(): void {
    if (this.state.progress.pickedStarterKnife) return;
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        equipped: {
          ...this.state.player.equipped,
          weapon: {
            level: Math.max(1, this.state.player.equipped.weapon.level),
          },
        },
      },
      progress: {
        ...this.state.progress,
        pickedStarterKnife: true,
      },
    };
    this.saveToStorage(false);
    this.emit();
  }

  /** Coleta a armadura simples abandonada na Base (eleva chest de Nv. 0 → Nv. 1). */
  public pickupStarterArmor(): void {
    if (this.state.progress.pickedStarterArmor) return;
    const prevMaxHp = this.state.player.maxHp;
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        equipped: {
          ...this.state.player.equipped,
          chest: {
            level: Math.max(1, this.state.player.equipped.chest.level),
          },
        },
      },
      progress: {
        ...this.state.progress,
        pickedStarterArmor: true,
      },
    };
    this.recomputeMaxHp();
    const hpGain = Math.max(0, this.state.player.maxHp - prevMaxHp);
    if (hpGain > 0) {
      this.state = {
        ...this.state,
        player: {
          ...this.state.player,
          hp: Math.min(this.state.player.maxHp, this.state.player.hp + hpGain),
        },
      };
    }
    this.saveToStorage(false);
    this.emit();
  }

  /** Upgrade direto de equipamento estilo clicker (compra imediata, sem drop/craft). */
  public upgradeEquipment(slot: EquipmentSlot): void {
    if (!this.state.progress.unlockedBlacksmith) {
      this.notify('Ferreiro bloqueado.', 'warn');
      return;
    }

    const currentLevel = this.state.player.equipped[slot].level;
    const cost = getEquipmentUpgradeCost(slot, currentLevel);
    if (!canAffordCost(this.state, cost)) {
      this.notify('Recursos insuficientes.', 'warn');
      return;
    }

    const nextLevel = currentLevel + 1;
    const prevMaxHp = this.state.player.maxHp;

    this.state = {
      ...this.state,
      resources: {
        wood: this.state.resources.wood - cost.wood,
        stone: this.state.resources.stone - cost.stone,
        herb: this.state.resources.herb - cost.herb,
      },
      player: {
        ...this.state.player,
        blood: this.state.player.blood - cost.blood,
        equipped: {
          ...this.state.player.equipped,
          [slot]: { level: nextLevel },
        },
      },
    };

    this.recomputeMaxHp();
    const hpGain = Math.max(0, this.state.player.maxHp - prevMaxHp);
    if (hpGain > 0) {
      this.state = {
        ...this.state,
        player: {
          ...this.state.player,
          hp: Math.min(this.state.player.maxHp, this.state.player.hp + hpGain),
        },
      };
    }

    this.saveToStorage(false);
    this.emit();
    this.notify(
      `${EQUIPMENT_SLOT_LABELS[slot]} Nv.${nextLevel} (${getEquipmentDisplayName(slot, nextLevel)})`,
      'gain',
    );
  }

  private readAndParseKey(key: string): GameState | null {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return normalizeSave(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  private loadFromStorage(): GameState {
    const primary = this.readAndParseKey(STORAGE_KEY);
    const loaded = primary ?? this.readAndParseKey(BACKUP_STORAGE_KEY) ?? createInitialState();

    const elapsedSec = calcOfflineElapsedSec(loaded.savedAt, Date.now());
    if (elapsedSec > 0) {
      (['wood', 'stone', 'herb'] as ResourceType[]).forEach((mat) => {
        const cap = loaded.gathering.capacity[mat];
        const current = loaded.resources[mat];
        if (current >= cap) return;
        const rate = getGatheringRate(loaded.gathering.upgrades[mat]);
        if (rate <= 0) return;
        const gained = Math.floor(rate * elapsedSec);
        if (gained > 0) {
          loaded.resources[mat] = Math.min(cap, current + gained);
        }
      });
      if (!loaded.progress.unlockedAlchemist && loaded.resources.herb > 0) {
        loaded.progress.unlockedAlchemist = true;
      }
    }

    return loaded;
  }

  public saveToStorage(notify = false): void {
    try {
      const savedAt = Date.now();
      this.state = { ...this.state, savedAt };
      const serialized = JSON.stringify(this.state);
      const previous = window.localStorage.getItem(STORAGE_KEY);
      if (previous) {
        window.localStorage.setItem(BACKUP_STORAGE_KEY, previous);
      }
      window.localStorage.setItem(STORAGE_KEY, serialized);
      this.snapshot = this.buildSnapshot();
      if (notify) {
        this.notify('Progresso salvo.', 'info');
      }
    } catch {
      if (notify) {
        this.notify('Falha ao salvar.', 'warn');
      }
    }
  }

  public exportSave(): string {
    this.saveToStorage(false);
    return JSON.stringify(this.state);
  }

  public importSave(rawJson: string): boolean {
    try {
      const normalized = normalizeSave(JSON.parse(rawJson));
      if (!normalized) {
        this.notify('Save inválido ou incompatível.', 'warn');
        return false;
      }
      this.state = normalized;
      this.recomputeMaxHp();
      this.overlay = 'none';
      this.isDungeonPaused = false;
      this.resourceFrac = { wood: 0, stone: 0, herb: 0 };
      if (this.state.progress.currentScreen === 'dungeon' && !this.state.progress.awaitingNextFloor) {
        this.spawnCurrentEnemy();
      } else {
        this.combat = null;
      }
      this.saveToStorage(false);
      this.notify('Save importado.', 'gain');
      return true;
    } catch {
      this.notify('Erro ao ler o código de save.', 'warn');
      return false;
    }
  }

  private handleTick(ctx: TickContext): void {
    let changed = false;
    const nextResources = { ...this.state.resources };

    (['wood', 'stone', 'herb'] as ResourceType[]).forEach((mat) => {
      const cap = this.state.gathering.capacity[mat];
      if (nextResources[mat] >= cap) {
        this.resourceFrac[mat] = 0;
        return;
      }
      const rate = getGatheringRate(this.state.gathering.upgrades[mat]);
      if (rate > 0) {
        this.resourceFrac[mat] += rate * ctx.dtSec;
        const gained = Math.floor(this.resourceFrac[mat]);
        if (gained > 0) {
          this.resourceFrac[mat] -= gained;
          nextResources[mat] = Math.min(cap, nextResources[mat] + gained);
          changed = true;
        }
      }
    });

    if (changed) {
      const nextProgress = { ...this.state.progress };
      let alchemistUnlockedNow = false;
      if (!nextProgress.unlockedAlchemist && nextResources.herb > 0) {
        nextProgress.unlockedAlchemist = true;
        alchemistUnlockedNow = true;
      }
      this.state = {
        ...this.state,
        resources: nextResources,
        progress: nextProgress,
      };
      if (alchemistUnlockedNow) {
        this.saveToStorage(false);
        this.notify('Alquimista desbloqueado.', 'unlock');
      }
    }

    if (
      this.state.progress.currentScreen === 'dungeon' &&
      !this.state.progress.blacksmithCutscenePending &&
      !this.isDungeonPaused &&
      this.combat
    ) {
      const { bonusAtkEquip, atkSpeedPct } = calcBonusFromEquipment(
        this.state.player.equipped,
      );
      const playerInterval = calcPlayerAttackInterval(atkSpeedPct);
      const playerProg = this.combat.playerAttackProgress + ctx.dtSec / playerInterval;
      const enemyProg =
        this.combat.enemyAttackProgress + ctx.dtSec / getEnemyAttackInterval(this.state.progress.currentFloor);

      this.combat = {
        ...this.combat,
        playerAttackProgress: playerProg,
        enemyAttackProgress: enemyProg,
      };
      changed = true;

      if (playerProg >= 1) {
        this.combat = { ...this.combat, playerAttackProgress: 0 };
          const atk = calcAtk(this.state.player.level, bonusAtkEquip);
        this.applyDamageToEnemy(atk, false);
      }

      if (
        this.combat &&
        this.state.progress.currentScreen === 'dungeon' &&
        !this.isDungeonPaused &&
        this.combat.enemyAttackProgress >= 1
      ) {
        const { bonusDefEquip } = calcBonusFromEquipment(this.state.player.equipped);
        const def = calcDef(this.state.player.level, bonusDefEquip);
        const ward = this.state.inventory.potionEffects.find((e) => e.effect === 'resist' && e.expiresAt > Date.now());
        const baseDamage = calcDamageTaken(this.combat.enemyAtk, def);
        const dmgTaken = this.combat.isBoss && ward
          ? Math.max(1, Math.round(baseDamage * (1 - ward.power / 100))) : baseDamage;
        const nextHp = this.state.player.hp - dmgTaken;
        this.logCombat(`${this.combat.enemyName} causou ${dmgTaken} de dano.`, 'enemy');

        this.combat = {
          ...this.combat,
          enemyAttackProgress: 0,
          enemyAttackSeq: this.combat.enemyAttackSeq + 1,
        };

        if (nextHp <= 0) {
          this.handlePlayerDeath();
          return;
        }
        this.state = {
          ...this.state,
          player: { ...this.state.player, hp: nextHp },
        };
      }
    }

    if (changed) {
      this.emit();
    }

    this.saveAccumulatorSec += ctx.dtSec;
    if (this.saveAccumulatorSec >= AUTO_SAVE_INTERVAL_SEC) {
      this.saveAccumulatorSec = 0;
      this.saveToStorage(false);
    }
  }

  public completeIntro(): void {
    this.overlay = 'none';
    this.isDungeonPaused = false;
    this.combat = null;
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        hp: this.state.player.maxHp,
      },
      progress: {
        ...this.state.progress,
        introSeen: true,
        currentScreen: 'base',
      },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public craftPotion(id: string): void {
    const recipe = POTION_RECIPES.find((p) => p.id === id);
    if (!recipe || !this.state.progress.unlockedAlchemist || this.state.resources.herb < recipe.herbCost || this.state.player.blood < recipe.bloodCost) return;
    const potions = [...this.state.inventory.potions];
    const index = potions.findIndex((p) => p.id === id);
    if (index >= 0) potions[index] = { ...potions[index], quantity: potions[index].quantity + 1 };
    else potions.push({ id, name: recipe.name, effect: recipe.effect, power: recipe.power, durationSec: recipe.durationSec, quantity: 1 });
    this.state = {
      ...this.state,
      resources: { ...this.state.resources, herb: this.state.resources.herb - recipe.herbCost },
      player: { ...this.state.player, blood: this.state.player.blood - recipe.bloodCost },
      inventory: { ...this.state.inventory, potions },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public equipPotion(slot: 0 | 1, id: string | null): void {
    if (id && !this.state.inventory.potions.some((p) => p.id === id && p.quantity > 0)) return;
    const equippedPotions: [string | null, string | null] = [...this.state.inventory.equippedPotions];
    if (id && equippedPotions[1 - slot] === id) equippedPotions[1 - slot] = null;
    equippedPotions[slot] = id;
    this.state = { ...this.state, inventory: { ...this.state.inventory, equippedPotions } };
    this.saveToStorage(false);
    this.emit();
  }

  public usePotion(slot: 0 | 1): void {
    const now = Date.now();
    const inventory = this.state.inventory;
    if (inventory.potionCooldownUntil > now) return;
    const id = inventory.equippedPotions[slot];
    const potion = inventory.potions.find((p) => p.id === id && p.quantity > 0);
    const recipe = POTION_RECIPES.find((p) => p.id === id);
    if (!potion || !recipe || (recipe.effect === 'heal' && this.state.player.hp >= this.state.player.maxHp)) return;
    const effects = inventory.potionEffects.filter((e) => e.expiresAt > now && e.effect !== recipe.effect);
    if (recipe.effect !== 'heal') effects.push({ effect: recipe.effect, power: recipe.power, expiresAt: now + (recipe.durationSec ?? 0) * 1000 });
    this.state = {
      ...this.state,
      player: recipe.effect === 'heal' ? { ...this.state.player, hp: Math.min(this.state.player.maxHp, this.state.player.hp + recipe.power) } : this.state.player,
      inventory: {
        ...inventory,
        potions: inventory.potions.map((p) => p.id === id ? { ...p, quantity: p.quantity - 1 } : p).filter((p) => p.quantity > 0),
        potionEffects: effects,
        potionCooldownUntil: now + POTION_COOLDOWN_SEC * 1000,
      },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public enterDungeonAtFloor(floor: number): void {
    const progress = this.state.progress;
    if (!Number.isInteger(floor) || floor < 1 || floor > Math.min(FLOORS_PER_MAP, progress.highestFloor)) return;
    if (progress.currentScreen === 'dungeon' && floor === progress.currentFloor) {
      this.closeOverlay();
      return;
    }
    const sameFloor = floor === progress.currentFloor;
    this.combatLog = [];
    this.state = {
      ...this.state,
      progress: {
        ...progress,
        currentFloor: floor,
        currentScreen: 'dungeon',
        killsInFloor: sameFloor ? progress.killsInFloor : 0,
        awaitingNextFloor: sameFloor && progress.awaitingNextFloor,
      },
    };
    this.isDungeonPaused = false;
    this.overlay = 'none';
    if (this.state.progress.awaitingNextFloor) this.combat = null;
    else this.spawnCurrentEnemy();
    this.saveToStorage(false);
    this.emit();
  }

  public navigate(screen: ScreenId): void {
    if (screen === 'alchemist' && !this.state.progress.unlockedAlchemist) return;
    if (screen === 'blacksmith' && !this.state.progress.unlockedBlacksmith) {
      this.notify('Ferreiro bloqueado.', 'warn');
      return;
    }
    if (screen === 'sacrifice' && !this.state.progress.unlockedRitual) {
      this.notify('Porta selada.', 'warn');
      return;
    }

    const leavingDungeon =
      this.state.progress.currentScreen === 'dungeon' && screen !== 'dungeon';
    const enteringBase = screen === 'base';
    const enteringDungeon = screen === 'dungeon';
    const bankedBlood = leavingDungeon ? this.state.player.runBlood : 0;

    this.isDungeonPaused = false;
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        hp: enteringBase || (leavingDungeon && screen === 'floorSelect') ? this.state.player.maxHp : this.state.player.hp,
        blood: this.state.player.blood + bankedBlood,
        runBlood: leavingDungeon || enteringDungeon ? 0 : this.state.player.runBlood,
      },
      progress: {
        ...this.state.progress,
        currentScreen: screen,
      },
    };

    if (enteringDungeon && !this.state.progress.awaitingNextFloor) {
      this.spawnCurrentEnemy();
    } else {
      this.combat = null;
    }

    this.overlay = 'none';
    this.saveToStorage(false);

    if (bankedBlood > 0) {
      this.notify(`+${bankedBlood} sangue guardado.`, 'gain');
    } else {
      this.emit();
    }
  }

  public setOverlay(overlay: OverlayId): void {
    this.overlay = this.overlay === overlay ? 'none' : overlay;
    this.emit();
  }

  public closeOverlay(): void {
    if (this.overlay === 'none') return;
    this.overlay = 'none';
    this.emit();
  }

  public toggleDungeonPause(): void {
    if (this.state.progress.currentScreen !== 'dungeon') return;
    this.isDungeonPaused = !this.isDungeonPaused;
    this.emit();
  }

  public setActiveMaterial(material: ResourceType): void {
    this.state = {
      ...this.state,
      gathering: {
        ...this.state.gathering,
        activeMaterial: material,
      },
    };
    this.emit();
  }

  public gatherActiveMaterial(mat: ResourceType = this.state.gathering.activeMaterial): number {
    const cap = this.state.gathering.capacity[mat];
    const current = this.state.resources[mat];
    if (current >= cap) {
      this.notify(`${RESOURCE_LABELS[mat].name} no limite (${cap}).`, 'warn');
      return 0;
    }

    const power = getGatheringClickPower(this.state.gathering.upgrades[mat]);
    const nextValue = Math.min(cap, current + power);
    const gained = nextValue - current;

    const nextProgress = { ...this.state.progress };
    let unlockedAlchemist = false;
    if (!nextProgress.unlockedAlchemist && mat === 'herb' && nextValue > 0) {
      nextProgress.unlockedAlchemist = true;
      unlockedAlchemist = true;
    }

    this.state = {
      ...this.state,
      resources: {
        ...this.state.resources,
        [mat]: nextValue,
      },
      progress: nextProgress,
    };

    if (unlockedAlchemist) {
      this.saveToStorage(false);
      this.notify('Alquimista desbloqueado.', 'unlock');
    } else {
      this.emit();
    }
    return gained;
  }

  public purchaseGatheringUpgrade(material: ResourceType, type: GatheringUpgradeType): void {
    const upg = this.state.gathering.upgrades[material];
    if (type === 'corruption' && upg.corruptionLevel >= MAX_GATHERING_CORRUPTION) return;
    const cost = getGatheringUpgradeCost(RESOURCE_LABELS[material].baseCost, upg, type);
    if (this.state.player.blood < cost) {
      this.notify(`Sangue insuficiente (${this.state.player.blood}/${cost}).`, 'warn');
      return;
    }

    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        blood: this.state.player.blood - cost,
      },
      gathering: {
        ...this.state.gathering,
        capacity: type === 'capacity' ? {
          ...this.state.gathering.capacity,
          [material]: this.state.gathering.capacity[material] + GATHERING_CAPACITY_STEP,
        } : this.state.gathering.capacity,
        upgrades: {
          ...this.state.gathering.upgrades,
          [material]: {
            ...upg,
            clickLevel: upg.clickLevel + (type === 'click' ? 1 : 0),
            autoLevel: upg.autoLevel + (type === 'auto' ? 1 : 0),
            capacityLevel: upg.capacityLevel + (type === 'capacity' ? 1 : 0),
            corruptionLevel: upg.corruptionLevel + (type === 'corruption' ? 1 : 0),
          },
        },
      },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public toggleAutoAdvance(): void {
    this.state = {
      ...this.state,
      progress: {
        ...this.state.progress,
        autoAdvance: !this.state.progress.autoAdvance,
      },
    };
    this.saveToStorage(false);
    this.emit();
  }

  public handlePlayerDeath(): void {
    const { lost, kept } = calcDeathBloodLoss(
      this.state.player.runBlood,
      this.state.player.deathBloodLossRate,
    );
    this.isDungeonPaused = false;
    this.combat = null;
    this.state = {
      ...this.state,
      player: {
        ...this.state.player,
        hp: this.state.player.maxHp,
        blood: this.state.player.blood + kept,
        runBlood: 0,
      },
      progress: {
        ...this.state.progress,
        currentScreen: 'base',
        currentFloor: 1,
        killsInFloor: 0,
        awaitingNextFloor: false,
      },
    };
    this.saveToStorage(false);
    this.emit();
    this.notify(`Você caiu. Run -${lost} sangue.`, 'warn');
  }
}

export const gameStore = new GameStore();
