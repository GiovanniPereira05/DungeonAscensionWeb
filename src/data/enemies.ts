import { ASSETS } from './assets';
import type { EnemyDefinition } from '../types/game';

/**
 * Inimigos extraídos da spritesheet Inimigos_FossoDosCarcereiro.png (1409x704, grade 4x2)
 * para os andares 1–10 (Fosso dos Carcereiros).
 */
export const FOSSO_ENEMIES: EnemyDefinition[] = [
  {
    id: 'cadaver-acorrentado',
    name: 'Cadáver Acorrentado',
    title: 'Servo do Fosso',
    spritePath: ASSETS.enemies.cadaverAcorrentado,
    spriteWidth: 210,
    spriteHeight: 276,
    minFloor: 1,
    maxFloor: 4,
    isBoss: false,
    hpMultiplier: 1.0,
    atkMultiplier: 0.9,
    bloodMultiplier: 1.0,
    xpMultiplier: 1.0,
    intentLabel: 'Golpe Enferrujado',
  },
  {
    id: 'cao-do-fosso',
    name: 'Cão do Fosso',
    title: 'Fera de Vigia',
    spritePath: ASSETS.enemies.caoDoFosso,
    spriteWidth: 291,
    spriteHeight: 169,
    minFloor: 1,
    maxFloor: 5,
    isBoss: false,
    hpMultiplier: 0.85,
    atkMultiplier: 1.15,
    bloodMultiplier: 1.0,
    xpMultiplier: 1.05,
    intentLabel: 'Mordida Voraz',
  },
  {
    id: 'guarda-decadente',
    name: 'Guarda Decadente',
    title: 'Carcereiro Morto-Vivo',
    spritePath: ASSETS.enemies.guardaDecadente,
    spriteWidth: 204,
    spriteHeight: 246,
    minFloor: 2,
    maxFloor: 6,
    isBoss: false,
    hpMultiplier: 1.1,
    atkMultiplier: 1.0,
    bloodMultiplier: 1.15,
    xpMultiplier: 1.15,
    intentLabel: 'Estocada Sombria',
  },
  {
    id: 'prisioneiro-jaula',
    name: 'Prisioneiro Enjaulado',
    title: 'Condenado Insano',
    spritePath: ASSETS.enemies.prisioneiroJaula,
    spriteWidth: 210,
    spriteHeight: 274,
    minFloor: 3,
    maxFloor: 8,
    isBoss: false,
    hpMultiplier: 1.25,
    atkMultiplier: 1.05,
    bloodMultiplier: 1.2,
    xpMultiplier: 1.2,
    intentLabel: 'Investida de Ferro',
  },
  {
    id: 'carrasco-encapuzado',
    name: 'Carrasco Encapuzado',
    title: 'Algoz da Cela',
    spritePath: ASSETS.enemies.carrascoEncapuzado,
    spriteWidth: 258,
    spriteHeight: 252,
    minFloor: 4,
    maxFloor: 9,
    isBoss: false,
    hpMultiplier: 1.2,
    atkMultiplier: 1.25,
    bloodMultiplier: 1.3,
    xpMultiplier: 1.25,
    intentLabel: 'Maça de Espinhos',
  },
  {
    id: 'carcereiro-blindado',
    name: 'Carcereiro Blindado',
    title: 'Muralha do Fosso',
    spritePath: ASSETS.enemies.carcereiroBlindado,
    spriteWidth: 256,
    spriteHeight: 288,
    minFloor: 6,
    maxFloor: 9,
    isBoss: false,
    hpMultiplier: 1.55,
    atkMultiplier: 1.15,
    bloodMultiplier: 1.4,
    xpMultiplier: 1.4,
    intentLabel: 'Escudo Esmagador',
  },
  {
    id: 'bruto-acorrentado',
    name: 'Bruto Acorrentado',
    title: 'Verdugo Colossal',
    spritePath: ASSETS.enemies.brutoAcorrentado,
    spriteWidth: 337,
    spriteHeight: 288,
    minFloor: 7,
    maxFloor: 10,
    isBoss: false,
    hpMultiplier: 1.8,
    atkMultiplier: 1.35,
    bloodMultiplier: 1.6,
    xpMultiplier: 1.6,
    intentLabel: 'Porrete Brutal',
  },
  {
    id: 'guardiao-lanterna',
    name: 'Guardião da Lanterna',
    title: 'Chefe do Fosso dos Carcereiros',
    spritePath: ASSETS.enemies.guardiaoLanterna,
    spriteWidth: 236,
    spriteHeight: 274,
    minFloor: 10,
    maxFloor: 10,
    isBoss: true,
    isGatekeeper: true,
    hpMultiplier: 3.0,
    atkMultiplier: 1.6,
    bloodMultiplier: 4.0,
    xpMultiplier: 4.0,
    intentLabel: 'Chama das Correntes',
  },
];

export function getEnemyForFloor(floor: number): EnemyDefinition {
  if (floor === 1) return FOSSO_ENEMIES[0];
  if (floor % 10 === 0) {
    return FOSSO_ENEMIES.find((e) => e.isGatekeeper) ?? FOSSO_ENEMIES[FOSSO_ENEMIES.length - 1];
  }
  const eligible = FOSSO_ENEMIES.filter(
    (e) => !e.isBoss && floor >= e.minFloor && floor <= e.maxFloor,
  );
  if (eligible.length === 0) {
    return FOSSO_ENEMIES[floor % (FOSSO_ENEMIES.length - 1)];
  }
  return eligible[(floor - 1) % eligible.length];
}

export const FIRST_FLOOR_BOSS: EnemyDefinition = {
  ...FOSSO_ENEMIES[2],
  id: 'carcereiro-das-correntes',
  name: 'Carcereiro das Correntes',
  title: 'Vigia da Forja',
  isBoss: true,
  minFloor: 1,
  maxFloor: 1,
  hpMultiplier: 2.5,
  atkMultiplier: 1.4,
  bloodMultiplier: 2,
  xpMultiplier: 2,
  intentLabel: 'Golpe de Correntes',
};
