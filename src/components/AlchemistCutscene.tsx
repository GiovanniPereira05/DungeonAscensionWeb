import React, { useCallback, useEffect, useState } from 'react';
import { ASSETS } from '../data/assets';
import { gameStore } from '../state/gameStore';
import { useGameStore } from '../state/useGameStore';

const LINES = [
  'Ao voltar ao refúgio, você sente um cheiro doce e amargo. Algo remexe as ervas entre os frascos.',
  'Uma criatura encapuzada ergue a cabeça. Sob o capuz, dois olhos vermelhos acompanham cada movimento seu.',
  'Com mãos trêmulas, ela bebe uma poção até a última gota. Depois mastiga um punhado de ervas, ainda procurando mais.',
  '“Mais... sempre preciso de mais.” A criatura solta uma risada rouca e ajeita os frascos sobre a mesa.',
  '“Traga-me ervas e Sangue. Eu farei suas poções.” O Alquimista volta ao trabalho, incapaz de largar seus frascos.',
];

export const AlchemistCutscene: React.FC = () => {
  const { state } = useGameStore();
  const [step, setStep] = useState(0);
  const hasBlacksmith = state.progress.unlockedBlacksmith;
  const advance = useCallback(() => {
    if (step < LINES.length - 1) setStep((current) => current + 1);
    else gameStore.completeAlchemistCutscene();
  }, [step]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (!event.repeat) advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advance]);

  return (
    <button type="button" className="alchemist-cinematic" onClick={advance} aria-label="Avançar cena do Alquimista">
      <span className="alchemist-cinematic__scene">
        <img src={hasBlacksmith ? ASSETS.backgrounds.baseComAlquimista : ASSETS.backgrounds.base} alt="Refúgio" className="pixel-art" />
        {!hasBlacksmith && <img src={ASSETS.items.alchemist} alt="" className="alchemist-cinematic__npc pixel-art" />}
      </span>
      <span className="alchemist-cinematic__text">{LINES[step]}</span>
      <span className="alchemist-cinematic__hint">{step === LINES.length - 1 ? '▸ continuar' : '▸ avançar'}</span>
    </button>
  );
};
