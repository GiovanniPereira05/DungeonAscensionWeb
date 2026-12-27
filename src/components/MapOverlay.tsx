import React, { useEffect } from 'react';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';
import type { ScreenId } from '../types/game';

interface MapNodeDef {
  id: ScreenId;
  name: string;
  x: string;
  y: string;
  sub: string;
  notify?: boolean;
}

export const MapOverlay: React.FC = () => {
  const { state, overlay, hasNotifications } = useGameStore();

  useEffect(() => {
    if (overlay !== 'map') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') gameStore.closeOverlay();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlay]);

  if (overlay !== 'map') return null;

  const current = state.progress.currentScreen;

  const nodes: MapNodeDef[] = [
    {
      id: 'gathering',
      name: 'Materiais',
      sub: 'Madeira · Pedra · Erva',
      x: '22%',
      y: '50%',
      notify: hasNotifications.gathering,
    },
    {
      id: 'base',
      name: 'Base',
      sub: 'Refúgio',
      x: '50%',
      y: '50%',
    },
    {
      id: 'dungeon',
      name: 'Dungeon',
      sub: '',
      x: '78%',
      y: '50%',
    },
  ];

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Mapa"
      onClick={(e) => {
        if (e.target === e.currentTarget) gameStore.closeOverlay();
      }}
    >
      <div className="parchment-map-frame">
        <div className="parchment-map-grain" aria-hidden="true" />

        <div className="parchment-map-content">
          <header className="parchment-map__header">
            <h2 className="parchment-map__title">Mapa</h2>
            <button
              type="button"
              className="wax-close-btn"
              onClick={() => gameStore.closeOverlay()}
            >
              Fechar
            </button>
          </header>

          <div className="map-canvas">
            <svg
              className="map-routes-svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 22 50 L 50 50"
                fill="none"
                stroke="#80786a"
                strokeWidth="0.9"
                strokeDasharray="2.4 1.8"
              />
              <path
                d="M 50 50 L 78 50"
                fill="none"
                stroke="#851820"
                strokeWidth="1"
                strokeDasharray="2.6 1.8"
              />
            </svg>

            {nodes.map((node) => {
              const isCurrent = current === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`map-node ${isCurrent ? 'map-node--current' : ''}`}
                  style={{ left: node.x, top: node.y }}
                  onClick={() => gameStore.navigate(node.id === 'dungeon' ? 'floorSelect' : node.id)}
                >
                  <div className="map-node__name">
                    <span>{node.name}</span>
                    {node.notify && <span className="notif-dot" />}
                  </div>
                  {(isCurrent || node.sub) && (
                    <span className="map-node__state">{isCurrent ? 'Aqui' : node.sub}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
