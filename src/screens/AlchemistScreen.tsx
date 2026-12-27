import React from 'react';
import { PotionSlots } from '../components/PotionSlots';
import { POTION_RECIPES } from '../data/potions';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const AlchemistScreen: React.FC = () => {
  const { state } = useGameStore();
  return (
    <div className="split-screen">
      <aside className="grim-left">
        <button type="button" className="crypt-btn" onClick={() => gameStore.navigate('base')}>← Base</button>
        <PotionSlots />
      </aside>
      <section className="alchemy-screen">
        <h2>Alquimista</h2>
        <p>Ervas {state.resources.herb} · Sangue {state.player.blood}</p>
        {POTION_RECIPES.map((recipe) => {
          const quantity = state.inventory.potions.find((p) => p.id === recipe.id)?.quantity ?? 0;
          const canCraft = state.resources.herb >= recipe.herbCost && state.player.blood >= recipe.bloodCost;
          return (
            <article className="crypt-box alchemy-recipe" key={recipe.id}>
              <strong>{recipe.name} · ×{quantity}</strong>
              <p>{recipe.description}</p>
              <div className="alchemy-recipe__actions">
                <button type="button" className="crypt-btn" disabled={!canCraft} onClick={() => gameStore.craftPotion(recipe.id)}>
                  Criar · {recipe.herbCost} ervas · {recipe.bloodCost} sangue
                </button>
                {([0, 1] as const).map((slot) => (
                  <button key={slot} type="button" className="crypt-btn" disabled={quantity <= 0} onClick={() => gameStore.equipPotion(slot, recipe.id)}>
                    {state.inventory.equippedPotions[slot] === recipe.id ? `Equipado ${slot + 1}` : `Equipar ${slot + 1}`}
                  </button>
                ))}
              </div>
            </article>
          );
        })}
        {([0, 1] as const).map((slot) => (
          <button key={slot} type="button" className="crypt-btn" disabled={!state.inventory.equippedPotions[slot]} onClick={() => gameStore.equipPotion(slot, null)}>
            Esvaziar espaço {slot + 1}
          </button>
        ))}
      </section>
    </div>
  );
};
