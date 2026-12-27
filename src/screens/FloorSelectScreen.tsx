import React from 'react';
import { FLOORS_PER_MAP } from '../engine/formulas';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

export const FloorSelectScreen: React.FC = () => {
  const { state } = useGameStore();
  const unlockedFloorCount = Math.min(FLOORS_PER_MAP, state.progress.highestFloor);

  const backToMap = () => {
    gameStore.navigate('base');
    gameStore.setOverlay('map');
  };

  return (
    <section className="floor-screen">
      <header className="floor-screen__header">
        <button type="button" className="crypt-btn" onClick={backToMap}>← Mapa</button>
        <div>
          <h2>Dungeon</h2>
          <p>Fosso dos Carcereiros</p>
        </div>
      </header>
      <div className="floor-screen__list" aria-label="Lista de andares">
        {Array.from({ length: unlockedFloorCount }, (_, index) => {
          const floor = index + 1;
          return (
            <button
              key={floor}
              type="button"
              className="floor-screen__row"
              onClick={() => gameStore.enterDungeonAtFloor(floor)}
            >
              <strong>Andar {floor}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
};
