import type { TickContext } from '../types/game';

export type TickCallback = (ctx: TickContext) => void;

export interface TickEngineOptions {
  /** Intervalo do loop em milissegundos (padrão: 250ms = 4 ticks/s). */
  intervalMs?: number;
  /** Limite máximo de dt por tick em segundos para evitar saltos bruscos ao trocar de aba. */
  maxDtSec?: number;
  onTick: TickCallback;
}

/**
 * Loop de jogo completamente desacoplado da UI/DOM.
 * Mantém apenas temporizador e emite delta time para a store central.
 */
export class TickEngine {
  private readonly intervalMs: number;
  private readonly maxDtSec: number;
  private readonly onTick: TickCallback;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private lastTickMs = 0;

  constructor(options: TickEngineOptions) {
    this.intervalMs = options.intervalMs ?? 250;
    this.maxDtSec = options.maxDtSec ?? 2;
    this.onTick = options.onTick;
  }

  public isRunning(): boolean {
    return this.timerId !== null;
  }

  public start(): void {
    if (this.timerId !== null) return;
    this.lastTickMs = Date.now();
    this.timerId = setInterval(() => {
      const now = Date.now();
      const rawDtSec = Math.max(0, (now - this.lastTickMs) / 1000);
      this.lastTickMs = now;
      const dtSec = Math.min(this.maxDtSec, rawDtSec);
      this.onTick({ dtSec, now });
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.timerId === null) return;
    clearInterval(this.timerId);
    this.timerId = null;
  }
}
