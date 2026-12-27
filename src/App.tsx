import React, { useEffect } from 'react';
import { IntroSequence } from './components/IntroSequence';
import { BlacksmithCutscene } from './components/BlacksmithCutscene';
import { AlchemistCutscene } from './components/AlchemistCutscene';
import { InventoryOverlay, InventoryView } from './components/InventoryOverlay';
import { MapOverlay } from './components/MapOverlay';
import { RightSidebar } from './components/RightSidebar';
import { BaseScreen } from './screens/BaseScreen';
import { BlacksmithScreen } from './screens/BlacksmithScreen';
import { AlchemistScreen } from './screens/AlchemistScreen';
import { DungeonScreen } from './screens/DungeonScreen';
import { FloorSelectScreen } from './screens/FloorSelectScreen';
import { GatheringScreen } from './screens/GatheringScreen';
import { SacrificeScreen } from './screens/SacrificeScreen';
import { gameStore } from './state/gameStore';
import { useGameStore } from './state/useGameStore';

export const App: React.FC = () => {
  const { state, overlay } = useGameStore();

  useEffect(() => {
    gameStore.startEngine();
    return () => {
      gameStore.stopEngine();
    };
  }, []);

  const renderScreen = () => {
    switch (state.progress.currentScreen) {
      case 'base':
        return <BaseScreen />;
      case 'gathering':
        return <GatheringScreen />;
      case 'dungeon':
        return <DungeonScreen />;
      case 'floorSelect':
        return <FloorSelectScreen />;
      case 'blacksmith':
        return <BlacksmithScreen />;
      case 'alchemist':
        return <AlchemistScreen />;
      case 'sacrifice':
        return <SacrificeScreen />;
      case 'inventory':
        return <InventoryView />;
      default:
        return <BaseScreen />;
    }
  };

  if (!state.progress.introSeen) {
    return (
      <>
        <IntroSequence />
        <div className="crt-vignette" aria-hidden="true" />
      </>
    );
  }

  if (state.progress.blacksmithCutscenePending) {
    return <BlacksmithCutscene />;
  }

  if (state.progress.currentScreen === 'base' && state.progress.unlockedAlchemist && !state.progress.alchemistCutsceneSeen) {
    return <AlchemistCutscene />;
  }

  const isMapOpen = overlay === 'map';

  return (
    <div className={`game-shell ${isMapOpen ? 'game-shell--map-open' : ''}`}>
      <main className="screen-viewport">{renderScreen()}</main>

      {/* §4.1 / §4.3: barra lateral direita oculta temporariamente enquanto o mapa está aberto */}
      <RightSidebar />

      <MapOverlay />
      <InventoryOverlay />

      <div className="crt-vignette" aria-hidden="true" />
    </div>
  );
};

export default App;
