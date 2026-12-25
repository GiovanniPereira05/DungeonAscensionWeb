import React, { useCallback, useEffect, useState } from 'react';
import { gameStore } from '../state/gameStore';

const INTRO_LINES: string[] = [
  'Você desperta sentindo o frio do concreto contra o corpo.',
  'Sua cabeça lateja. A dor do impacto ainda reverbera em sua mente.',
  'Você tenta se lembrar de como chegou ali, mas não consegue. Sua memória está em branco. Tudo o que resta é a dor.',
  'Ao olhar ao redor, percebe que está dentro de uma cela velha e abandonada.',
  'As barras de ferro estão tão corroídas pelo tempo que parecem prestes a desmoronar. Com algum esforço, você consegue quebrá-las com as próprias mãos.',
  'Um grunhido ecoa pelos corredores.',
  'Sem pensar duas vezes, você corre em busca do único lugar que parece minimamente seguro naquele lugar pútrido.',
];

export const IntroSequence: React.FC = () => {
  const [step, setStep] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const advance = useCallback(() => {
    if (fadingOut) return;
    if (step < INTRO_LINES.length - 1) {
      setStep((prev) => prev + 1);
      return;
    }
    setFadingOut(true);
    window.setTimeout(() => {
      gameStore.completeIntro();
    }, 450);
  }, [step, fadingOut]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advance]);

  return (
    <div
      className={`intro-screen ${fadingOut ? 'intro-screen--fade-out' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="Clique para avançar a narrativa"
      onClick={advance}
    >
      <div className="intro-content">
        <p key={step} className="intro-line">
          {INTRO_LINES[step]}
        </p>
      </div>

      <div className="intro-hint" aria-hidden="true">
        {step < INTRO_LINES.length - 1 ? '▸ clique' : '▸ entrar'}
      </div>
    </div>
  );
};
