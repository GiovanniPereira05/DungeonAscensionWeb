import React from 'react';
import type { ResourceType } from '../types/game';

interface IconProps {
  size?: number;
  className?: string;
}

/** Gota de sangue seco pixel-art (12x12) */
export const BloodDropIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="1" width="2" height="2" fill="#8f1820" />
    <rect x="4" y="3" width="4" height="2" fill="#a81d27" />
    <rect x="3" y="5" width="6" height="4" fill="#8f1820" />
    <rect x="4" y="9" width="4" height="2" fill="#5e0e13" />
    <rect x="4" y="5" width="1" height="2" fill="#d94e58" />
    <rect x="5" y="4" width="1" height="1" fill="#d94e58" />
  </svg>
);

/** Crânio osso sujo pixel-art (12x12) */
export const SkullIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="1" width="6" height="2" fill="#b8b09e" />
    <rect x="2" y="3" width="8" height="4" fill="#9c9382" />
    <rect x="3" y="7" width="6" height="2" fill="#7a7264" />
    <rect x="4" y="9" width="4" height="2" fill="#635c50" />
    <rect x="3" y="4" width="2" height="2" fill="#0d0b0e" />
    <rect x="7" y="4" width="2" height="2" fill="#0d0b0e" />
    <rect x="5" y="6" width="2" height="1" fill="#0d0b0e" />
    <rect x="5" y="9" width="1" height="2" fill="#0d0b0e" />
    <rect x="4" y="2" width="3" height="1" fill="#d4ccb8" />
  </svg>
);

/** Marca de Ascensão / Runa de osso (12x12) */
export const AscensionRuneIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="1" width="2" height="10" fill="#a88743" />
    <rect x="2" y="4" width="8" height="2" fill="#a88743" />
    <rect x="4" y="2" width="4" height="1" fill="#d9ba73" />
    <rect x="5" y="4" width="2" height="2" fill="#f0d99e" />
    <rect x="3" y="9" width="6" height="1" fill="#634b1e" />
  </svg>
);

/** Ícone compacto de Madeira corrompida (16x16) */
export const WoodIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="11" width="12" height="3" fill="#2b1914" />
    <rect x="4" y="8" width="8" height="4" fill="#4a2b20" />
    <rect x="5" y="4" width="6" height="5" fill="#5e3628" />
    <rect x="6" y="2" width="3" height="3" fill="#4a2b20" />
    <rect x="11" y="5" width="3" height="2" fill="#3b2119" />
    <rect x="2" y="6" width="3" height="2" fill="#3b2119" />
    {/* veios de sangue */}
    <rect x="7" y="5" width="1" height="4" fill="#8f1820" />
    <rect x="8" y="8" width="2" height="1" fill="#8f1820" />
    <rect x="7" y="10" width="1" height="2" fill="#b8232d" />
  </svg>
);

/** Ícone compacto de Pedra manchada (16x16) */
export const StoneIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="10" width="10" height="4" fill="#242329" />
    <rect x="2" y="6" width="12" height="5" fill="#3f3d47" />
    <rect x="4" y="3" width="8" height="4" fill="#595663" />
    <rect x="5" y="2" width="5" height="2" fill="#74707d" />
    {/* rachaduras com sangue */}
    <rect x="6" y="5" width="1" height="3" fill="#0d0c0f" />
    <rect x="7" y="7" width="2" height="1" fill="#0d0c0f" />
    <rect x="9" y="8" width="1" height="3" fill="#8f1820" />
    <rect x="6" y="6" width="1" height="1" fill="#b0222b" />
  </svg>
);

/** Ícone compacto de Erva pálida (16x16) */
export const HerbIcon: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="7" y="7" width="2" height="7" fill="#384d32" />
    <rect x="4" y="9" width="3" height="2" fill="#4f6b46" />
    <rect x="9" y="8" width="3" height="2" fill="#4f6b46" />
    <rect x="3" y="4" width="4" height="4" fill="#6b8f5c" />
    <rect x="9" y="3" width="4" height="4" fill="#5e8052" />
    <rect x="6" y="2" width="4" height="4" fill="#8aab76" />
    {/* ponta sangrenta / pálida */}
    <rect x="7" y="2" width="2" height="2" fill="#c9cbb8" />
    <rect x="4" y="5" width="1" height="2" fill="#8f1820" />
    <rect x="10" y="4" width="1" height="1" fill="#8f1820" />
  </svg>
);

export const ResourcePixelIcon: React.FC<{ resource: ResourceType; size?: number }> = ({
  resource,
  size = 20,
}) => {
  if (resource === 'wood') return <WoodIcon size={size} />;
  if (resource === 'stone') return <StoneIcon size={size} />;
  return <HerbIcon size={size} />;
};

/** Nó grande pixel-art 32x32 para o centro da Área de Gathering */
export const GatheringNodeSprite: React.FC<{ resource: ResourceType; size?: number }> = ({
  resource,
  size = 224,
}) => {
  if (resource === 'wood') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
        {/* sombra no chão */}
        <rect x="5" y="27" width="22" height="3" fill="#060507" />
        {/* raízes */}
        <rect x="4" y="25" width="6" height="3" fill="#21130e" />
        <rect x="22" y="25" width="6" height="3" fill="#21130e" />
        <rect x="8" y="23" width="16" height="5" fill="#2e1b14" />
        {/* tronco retorcido */}
        <rect x="10" y="14" width="12" height="11" fill="#3d241b" />
        <rect x="11" y="7" width="10" height="9" fill="#4f2e22" />
        <rect x="12" y="4" width="6" height="5" fill="#3d241b" />
        {/* galhos mortos */}
        <rect x="5" y="9" width="6" height="2" fill="#2e1b14" />
        <rect x="4" y="6" width="2" height="4" fill="#2e1b14" />
        <rect x="21" y="8" width="6" height="2" fill="#2e1b14" />
        <rect x="25" y="4" width="2" height="5" fill="#3d241b" />
        {/* fenda grotesca / seiva sangrenta */}
        <rect x="14" y="10" width="4" height="7" fill="#0e0607" />
        <rect x="15" y="11" width="2" height="5" fill="#7a151c" />
        <rect x="15" y="16" width="1" height="5" fill="#a81d27" />
        <rect x="16" y="18" width="2" height="3" fill="#5e0d12" />
        <rect x="14" y="22" width="3" height="2" fill="#a81d27" />
        <rect x="12" y="26" width="6" height="2" fill="#630f15" />
        {/* olhos/feridas na casca */}
        <rect x="12" y="8" width="1" height="1" fill="#d94e58" />
        <rect x="19" y="10" width="1" height="1" fill="#d94e58" />
        {/* textura da casca */}
        <rect x="12" y="13" width="1" height="8" fill="#2b1711" />
        <rect x="20" y="12" width="1" height="10" fill="#2b1711" />
        <rect x="13" y="5" width="2" height="1" fill="#6e4232" />
        <rect x="11" y="18" width="1" height="1" fill="#6e4232" />
      </svg>
    );
  }

  if (resource === 'stone') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="4" y="27" width="24" height="3" fill="#060507" />
        {/* base rochosa */}
        <rect x="5" y="21" width="22" height="7" fill="#1e1c22" />
        <rect x="6" y="13" width="20" height="10" fill="#323039" />
        <rect x="9" y="7" width="14" height="8" fill="#46434f" />
        <rect x="12" y="4" width="8" height="4" fill="#5d5969" />
        {/* destaques */}
        <rect x="12" y="4" width="4" height="1" fill="#7c778a" />
        <rect x="9" y="7" width="3" height="2" fill="#6a6675" />
        <rect x="7" y="14" width="2" height="5" fill="#4d4957" />
        {/* lados escuros */}
        <rect x="22" y="11" width="3" height="13" fill="#1f1d24" />
        <rect x="19" y="6" width="3" height="6" fill="#2d2b33" />
        {/* fissuras de sangue coagulado */}
        <rect x="15" y="6" width="2" height="6" fill="#0c0a0d" />
        <rect x="13" y="12" width="3" height="2" fill="#0c0a0d" />
        <rect x="16" y="13" width="2" height="7" fill="#0c0a0d" />
        <rect x="15" y="9" width="1" height="4" fill="#8f1820" />
        <rect x="16" y="14" width="1" height="5" fill="#b8232d" />
        <rect x="13" y="13" width="2" height="1" fill="#8f1820" />
        <rect x="17" y="20" width="3" height="2" fill="#7a151c" />
        <rect x="11" y="18" width="2" height="1" fill="#7a151c" />
        {/* runa gravada */}
        <rect x="9" y="16" width="1" height="4" fill="#6e2c32" />
        <rect x="8" y="17" width="3" height="1" fill="#6e2c32" />
      </svg>
    );
  }

  // herb
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="27" width="22" height="3" fill="#060507" />
      {/* ossos/terra na base */}
      <rect x="6" y="24" width="20" height="4" fill="#1a1816" />
      <rect x="7" y="25" width="5" height="2" fill="#8f8776" />
      <rect x="20" y="24" width="5" height="2" fill="#787162" />
      <rect x="12" y="23" width="8" height="2" fill="#2b2622" />
      {/* caule retorcido */}
      <rect x="15" y="12" width="2" height="12" fill="#2b3d28" />
      <rect x="14" y="15" width="1" height="6" fill="#3c5438" />
      {/* folhas laterais murchas */}
      <rect x="7" y="16" width="8" height="2" fill="#3e5938" />
      <rect x="6" y="14" width="4" height="3" fill="#527549" />
      <rect x="17" y="14" width="8" height="2" fill="#3e5938" />
      <rect x="21" y="12" width="4" height="3" fill="#527549" />
      {/* copa pálida e bulbos sangrentos */}
      <rect x="10" y="6" width="12" height="7" fill="#46633f" />
      <rect x="12" y="4" width="8" height="4" fill="#6b8f5e" />
      <rect x="8" y="8" width="4" height="4" fill="#587a4e" />
      <rect x="20" y="8" width="4" height="4" fill="#3c5438" />
      <rect x="13" y="5" width="6" height="2" fill="#aeb59c" />
      {/* esporos / veios rubros */}
      <rect x="15" y="8" width="2" height="3" fill="#8f1820" />
      <rect x="16" y="9" width="1" height="1" fill="#e05862" />
      <rect x="10" y="10" width="2" height="2" fill="#7a151c" />
      <rect x="21" y="10" width="1" height="2" fill="#7a151c" />
      <rect x="15" y="20" width="1" height="3" fill="#8f1820" />
      <rect x="9" y="19" width="1" height="1" fill="#c9cbb8" />
      <rect x="22" y="17" width="1" height="1" fill="#c9cbb8" />
    </svg>
  );
};

/** Porta / Altar do Sacrifício pixel-art (24x32) */
export const SacrificeDoorSprite: React.FC<{ unlocked: boolean; height?: number }> = ({
  unlocked,
  height = 176,
}) => (
  <svg
    width={Math.round(height * 0.75)}
    height={height}
    viewBox="0 0 24 32"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* arco de pedra */}
    <rect x="2" y="4" width="20" height="28" fill="#1b191e" />
    <rect x="4" y="2" width="16" height="4" fill="#29262e" />
    <rect x="1" y="28" width="22" height="4" fill="#141216" />
    <rect x="3" y="3" width="1" height="26" fill="#3a3640" />
    <rect x="20" y="3" width="1" height="26" fill="#0d0b0f" />
    {/* vão da porta */}
    <rect x="5" y="6" width="14" height="22" fill={unlocked ? '#2e080c' : '#08070a'} />
    {unlocked ? (
      <>
        <rect x="7" y="8" width="10" height="18" fill="#590d14" />
        <rect x="9" y="10" width="6" height="14" fill="#8f1820" />
        <rect x="11" y="12" width="2" height="10" fill="#d94e58" />
        <rect x="10" y="15" width="4" height="2" fill="#f2b880" />
      </>
    ) : (
      <>
        {/* tábuas/ferro */}
        <rect x="6" y="7" width="12" height="20" fill="#16141a" />
        <rect x="9" y="7" width="1" height="20" fill="#0b0a0e" />
        <rect x="14" y="7" width="1" height="20" fill="#0b0a0e" />
        {/* correntes cruzadas */}
        <rect x="5" y="10" width="14" height="2" fill="#3d3942" />
        <rect x="5" y="20" width="14" height="2" fill="#3d3942" />
        <rect x="6" y="11" width="2" height="1" fill="#5c5663" />
        <rect x="12" y="11" width="2" height="1" fill="#5c5663" />
        <rect x="16" y="21" width="2" height="1" fill="#5c5663" />
        {/* selo de osso e sangue seco */}
        <rect x="10" y="14" width="4" height="4" fill="#5c1318" />
        <rect x="11" y="15" width="2" height="2" fill="#9c9382" />
      </>
    )}
  </svg>
);

/** Bigorna pixel-art (20x16) */
export const AnvilIcon: React.FC<{ active?: boolean; size?: number }> = ({ active = false, size = 44 }) => (
  <svg width={size} height={Math.round(size * 0.8)} viewBox="0 0 20 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="4" width="16" height="3" fill={active ? '#686370' : '#2d2b30'} />
    <rect x="1" y="5" width="3" height="2" fill={active ? '#4e4954' : '#212024'} />
    <rect x="6" y="7" width="8" height="4" fill={active ? '#43404a' : '#212024'} />
    <rect x="4" y="11" width="12" height="3" fill={active ? '#2f2d36' : '#17161a'} />
    <rect x="5" y="4" width="10" height="1" fill={active ? '#918c9c' : '#403e45'} />
    {active && (
      <>
        <rect x="8" y="2" width="2" height="2" fill="#e06f2b" />
        <rect x="9" y="1" width="1" height="1" fill="#ffd98a" />
      </>
    )}
  </svg>
);

/** Frasco do Alquimista pixel-art (16x16) */
export const VialIcon: React.FC<{ active?: boolean; size?: number }> = ({ active = false, size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="6" y="1" width="4" height="2" fill={active ? '#70583c' : '#292624'} />
    <rect x="6" y="3" width="4" height="3" fill={active ? '#8c8a84' : '#2e2d2b'} />
    <rect x="4" y="6" width="8" height="7" fill={active ? '#434a42' : '#1f1f21'} />
    <rect x="5" y="13" width="6" height="2" fill={active ? '#2b302a' : '#151517'} />
    {active && (
      <>
        <rect x="5" y="9" width="6" height="4" fill="#4f8048" />
        <rect x="6" y="8" width="2" height="1" fill="#8eb87c" />
        <rect x="6" y="10" width="1" height="2" fill="#b8d4a7" />
      </>
    )}
  </svg>
);
