import React, { useCallback, useEffect, useState } from 'react';
import { ASSETS } from '../data/assets';
import { gameStore } from '../state/gameStore';

const SCENES = [
  'O carcereiro cai. O som das correntes ecoa pelo corredor e uma voz rouca responde do outro lado da cela.',
  'Você encontra a chave entre os pertences do carcereiro e abre a cela. Um homem marcado pelo fogo se levanta, ainda preso por algemas.',
  'Com a chave, você solta as algemas. O homem respira fundo e recolhe seu martelo. «Sou ferreiro. Devo minha vida a você.»',
  'No refúgio, o ferreiro lhe entrega as peças de equipamento que faltam e prepara sua forja. «Agora você tem uma chance.»',
];

export const BlacksmithCutscene: React.FC = () => {
  const [step, setStep] = useState(0);
  const advance = useCallback(() => {
    if (step < SCENES.length - 1) setStep((current) => current + 1);
    else gameStore.completeBlacksmithCutscene();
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
    <button
      type="button"
      className="intro-screen blacksmith-cutscene"
      style={{ backgroundImage: `linear-gradient(#0009, #000e), url(${step === SCENES.length - 1 ? ASSETS.backgrounds.baseComFerreiro : ASSETS.backgrounds.fossoDosCarcereiros})` }}
      onClick={advance}
      aria-label="Avançar cena do ferreiro"
    >
      <span className="intro-content"><span key={step} className="intro-line">{SCENES[step]}</span></span>
      <span className="intro-hint">{step === SCENES.length - 1 ? '▸ continuar' : '▸ clique'}</span>
    </button>
  );
};
