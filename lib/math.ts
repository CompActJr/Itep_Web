export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Progresso normalizado de `value` dentro da janela [start, end]. */
export function progressIn(value: number, start: number, end: number): number {
  return clamp01((value - start) / (end - start))
}

/** Hermite smoothstep: entrada e saída suaves. */
export function smoothstep(start: number, end: number, value: number): number {
  const t = progressIn(value, start, end)
  return t * t * (3 - 2 * t)
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}
