import { useSyncExternalStore } from 'react';
import { gameStore, type StoreSnapshot } from './gameStore';

export function useGameStore(): StoreSnapshot {
  return useSyncExternalStore(gameStore.subscribe, gameStore.getSnapshot);
}
