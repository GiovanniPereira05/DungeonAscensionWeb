import React, { useEffect, useState } from 'react';
import { POTION_RECIPES } from '../data/potions';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const PotionSlots: React.FC = () => {
  const { state } = useGameStore();
  const { equippedPotions, potions, potionCooldownUntil, potionEffects } = state.inventory;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const end = Math.max(potionCooldownUntil, ...potionEffects.map((e) => e.expiresAt));
    if (end <= Date.now()) return;
    const timer = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= end) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [potionCooldownUntil, potionEffects]);
  const remaining = Math.max(0, Math.ceil((potionCooldownUntil - now) / 1000));

  return (
    <div className="potion-slots">
      <h3 className="grim-section-title">Poções equipadas</h3>
      {([0, 1] as const).map((slot) => {
        const id = equippedPotions[slot];
        const potion = potions.find((p) => p.id === id);
        const name = POTION_RECIPES.find((p) => p.id === id)?.name ?? 'Vazio';
        return (
          <button key={slot} type="button" className="crypt-btn" disabled={!potion || remaining > 0 || (potion.effect === 'heal' && state.player.hp >= state.player.maxHp)} onClick={() => gameStore.usePotion(slot)}>
            {slot + 1} · {name}{potion ? ` ×${potion.quantity}` : ''}
          </button>
        );
      })}
      {remaining > 0 && <span>Recarga · {remaining}s</span>}
      {potionEffects.filter((e) => e.expiresAt > now).map((e) => (
        <span key={e.effect}>{e.effect === 'buff' ? 'Fúria' : 'Proteção'} · {Math.ceil((e.expiresAt - now) / 1000)}s</span>
      ))}
    </div>
  );
};
