import type { EquipmentSlot, ResourceType } from '../types/game';

export const ASSETS = {
  backgrounds: {
    base: '/assets/bg-base.jpeg',
    baseComFerreiro: '/assets/bg-base-ferreiro.jpeg',
    baseComAlquimista: '/assets/bg-base-alquimista.jpeg',
    fossoDosCarcereiros: '/assets/bg-fosso-carcereiros.jpeg',
    materiais: '/assets/bg-materiais.jpeg',
  },
  gatheringScenes: {
    wood: '/assets/bg-gathering-wood.png',
    stone: '/assets/bg-gathering-stone.png',
    herb: '/assets/bg-gathering-herb.png',
  },
  hud: {
    sidebarRight: '/assets/hud-sidebar-right.jpeg',
    mapParchment: '/assets/map-parchment.jpeg',
  },
  items: {
    alchemist: '/assets/alchemist.png',
    starterKnife: '/assets/starter-knife.png',
    starterArmor: '/assets/starter-armor.png',
  },
  sheets: {
    enemiesFosso: '/assets/enemies-sheet-fosso.png',
  },
  enemies: {
    carrascoEncapuzado: '/assets/enemies/enemy-carrasco-encapuzado.png',
    guardaDecadente: '/assets/enemies/enemy-guarda-decadente.png',
    carcereiroBlindado: '/assets/enemies/enemy-carcereiro-blindado.png',
    guardiaoLanterna: '/assets/enemies/enemy-guardiao-lanterna.png',
    caoDoFosso: '/assets/enemies/enemy-cao-do-fosso.png',
    prisioneiroJaula: '/assets/enemies/enemy-prisioneiro-jaula.png',
    brutoAcorrentado: '/assets/enemies/enemy-bruto-acorrentado.png',
    cadaverAcorrentado: '/assets/enemies/enemy-cadaver-acorrentado.png',
  },
} as const;

export function getGatheringSceneAsset(material: ResourceType, corruptionLevel: number): string {
  return corruptionLevel > 0
    ? `/assets/bg-gathering-${material}-corruption-${corruptionLevel}.png`
    : ASSETS.gatheringScenes[material];
}

export const EQUIPMENT_SLOT_LABELS: Record<EquipmentSlot, string> = {
  helm: 'Elmo',
  weapon: 'Arma',
  chest: 'Peitoral',
  legs: 'Calça',
  boots: 'Botas',
};

export const RESOURCE_LABELS: Record<
  ResourceType,
  { name: string; corruptedDesc: string; baseCost: number }
> = {
  wood: {
    name: 'Madeira',
    corruptedDesc: 'Raízes enegrecidas que vertem seiva rubro-escura nas fendas do fosso.',
    baseCost: 10,
  },
  stone: {
    name: 'Pedra',
    corruptedDesc: 'Lajes manchadas de ferro e sangue antigo, frias como correntes.',
    baseCost: 14,
  },
  herb: {
    name: 'Erva',
    corruptedDesc: 'Flora pálida que brota apenas sobre ossos esquecidos e cinza úmida.',
    baseCost: 18,
  },
};

/**
 * Coordenadas exatas (%) medidas sobre BarraLateralDireita.jpeg (756x1344)
 * para alinhar barras dinâmicas, slots clicáveis e botões sobre o sprite.
 * Ordem visual no sprite atual: Espada (weapon), Elmo (helm), Peitoral (chest), Calça (legs), Botas (boots).
 */
export const SIDEBAR_REGIONS = {
  aspectRatio: '756 / 1344',
  hpBar: { left: '25.66%', top: '8.18%', width: '58.20%', height: '2.38%' },
  xpBar: { left: '25.66%', top: '13.62%', width: '58.20%', height: '2.38%' },
  slots: {
    weapon: { left: '41.67%', top: '23.81%', width: '16.67%', height: '9.23%' },
    helm: { left: '41.67%', top: '34.82%', width: '16.67%', height: '9.15%' },
    chest: { left: '41.67%', top: '45.68%', width: '16.67%', height: '9.23%' },
    legs: { left: '41.67%', top: '56.77%', width: '16.67%', height: '9.08%' },
    boots: { left: '41.67%', top: '67.71%', width: '16.67%', height: '9.08%' },
  } as Record<EquipmentSlot, { left: string; top: string; width: string; height: string }>,
  buttons: {
    map: { left: '9.79%', top: '81.32%', width: '80.29%', height: '6.18%' },
    inventory: { left: '9.79%', top: '89.43%', width: '80.29%', height: '6.10%' },
  },
} as const;
