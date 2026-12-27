import type { PotionItem } from '../types/game';

export const POTION_COOLDOWN_SEC = 12;

export const POTION_RECIPES: (Omit<PotionItem, 'quantity'> & { herbCost: number; bloodCost: number; description: string })[] = [
  { id: 'healing', name: 'Poção de Cura', effect: 'heal', power: 40, herbCost: 5, bloodCost: 3, description: 'Recupera 40 HP imediatamente.' },
  { id: 'fury', name: 'Poção de Fúria', effect: 'buff', power: 25, durationSec: 20, herbCost: 8, bloodCost: 8, description: 'Aumenta o dano em 25% por 20 segundos.' },
  { id: 'ward', name: 'Poção de Proteção', effect: 'resist', power: 35, durationSec: 20, herbCost: 8, bloodCost: 8, description: 'Reduz o dano recebido de chefes em 35% por 20 segundos.' },
];
