import { easeInOutCubic, easeOutCubic, progressIn, smoothstep } from '@/lib/math'

/**
 * Coreografia do Hero como função pura do progresso.
 * A mesma função alimenta os dois motores: Framer Motion (thread principal) e
 * Scroll-driven Animations (compositor), então os dois desenham exatamente o mesmo quadro.
 *
 * Linha do tempo (v = progresso da animação, 0 a 1):
 *  0.00 - 0.06  ignição: núcleo acende, foguete afunda 9px (antecipação)
 *  0.06 - 0.56  subida acelerada (curva t^2.2) deixando o rastro de luz
 *  0.20 - 0.40  o rastro desce do ponto de lançamento até o chão
 *  0.28 - 0.93  o rastro se rasga em curva, como cortina, a partir do foguete
 *  0.56 - 0.92  dentro da abertura aparecem os indicadores e os clientes (só no palco do desktop)
 */

/** `stage`: indicadores revelados dentro do palco fixo (desktop e tablet). `compact`: celular, indicadores no fluxo. */
export type HeroLayout = 'stage' | 'compact'

/** Distância extra para o foguete sair por cima da navbar. */
export const EXIT_OVERSHOOT = 240

/**
 * Fração do trilho em que a coreografia chega ao fim.
 * - `stage` (0,8): os últimos 20% são pausa com tudo revelado, para os números não saírem
 *   da tela no mesmo instante em que aparecem.
 * - `compact` (1,32): no celular a cortina já cobre 99,6% da tela em v ≈ 0,75 (medido em 390x844),
 *   então o trilho termina aí (v = 1/1,32 ≈ 0,76) e os números entram logo depois, sem trecho em branco.
 */
export const ANIMATION_END: Readonly<Record<HeroLayout, number>> = { stage: 0.8, compact: 1.32 }

/** Momento em que os indicadores começam a contar (e passam a aceitar toque). */
export const REVEAL_AT: Readonly<Record<HeroLayout, number>> = { stage: 0.56, compact: 0.64 }

export interface RevealTiming {
  /** Início da entrada do primeiro cartão (em v). */
  readonly start: number
  /** Atraso das colunas das pontas em relação às centrais. */
  readonly step: number
  /** Atraso extra por cartão, da esquerda para a direita. */
  readonly stagger: number
  readonly span: number
  /** Entrada do bloco de clientes. */
  readonly blockStart: number
  readonly blockSpan: number
  /** Quanto cada bloco sobe enquanto aparece (px). */
  readonly lift: number
}

/**
 * Tempos da entrada dos indicadores.
 * Celular: a tela é estreita, então a abertura demora mais para passar por trás dos cartões. Medido em
 * 360x640 a 412x915, a área onde eles aparecem ainda é 96% céu em v = 0,50, 20% em 0,64 (só as bordas)
 * e 0% em 0,70. A entrada começa em 0,64 e termina em 0,754, antes do fim do trilho (0,758): os números
 * surgem dentro da abertura, como no desktop, e não existe tela branca entre a cortina e eles.
 */
export const REVEAL_TIMING: Readonly<Record<HeroLayout, RevealTiming>> = {
  stage: { start: 0.58, step: 0.08, stagger: 0.015, span: 0.16, blockStart: 0.74, blockSpan: 0.18, lift: 22 },
  compact: { start: 0.64, step: 0.015, stagger: 0.008, span: 0.075, blockStart: 0.66, blockSpan: 0.08, lift: 16 },
}

export function toAnimation(scrollProgress: number, layout: HeroLayout): number {
  return Math.min(1, Math.max(0, scrollProgress / ANIMATION_END[layout]))
}

export interface HeroMeasure {
  /** Do topo do palco até a base do foguete (px). */
  readonly tail: number
  /** Altura do palco (px). */
  readonly stage: number
}

export interface HeroFrame {
  readonly ignition: number
  readonly rocketY: number
  readonly rocketScaleX: number
  readonly rocketScaleY: number
  readonly exhaustScale: number
  readonly exhaustOpacity: number
  readonly trailUp: number
  readonly trailDown: number
  readonly trailOpacity: number
  readonly plumeWidth: number
  readonly plumeHeight: number
  readonly plumeVisible: number
  readonly wordmarkOpacity: number
  readonly copyOpacity: number
  readonly copyY: number
  readonly cueOpacity: number
}

export function heroFrame(v: number, { tail, stage }: HeroMeasure): HeroFrame {
  const ascent = progressIn(v, 0.06, 0.56) ** 2.2
  const dip = 9 * smoothstep(0, 0.05, v) * (1 - smoothstep(0.06, 0.14, v))
  const rocketY = dip - ascent * (tail + EXIT_OVERSHOOT)
  const stretch = 0.08 * Math.sin(Math.PI * progressIn(v, 0.07, 0.5))
  // Rasgo: nasce fino colado no foguete e se abre em curva, como uma cortina, até cobrir a tela
  const apex = tail + rocketY - 1.6 * stage * easeInOutCubic(progressIn(v, 0.5, 0.94))

  return {
    ignition: smoothstep(0, 0.06, v),
    rocketY,
    rocketScaleX: 1 - ascent * 0.2,
    rocketScaleY: (1 - ascent * 0.2) * (1 + stretch),
    exhaustScale: smoothstep(0.01, 0.07, v) * (0.5 + 1.1 * progressIn(v, 0.06, 0.4)),
    exhaustOpacity: smoothstep(0.01, 0.05, v),
    // Linha de luz: acima do ponto de lançamento segue o foguete, abaixo dele desce até o chão
    trailUp: Math.min(1, (ascent * (tail + EXIT_OVERSHOOT)) / tail),
    trailDown: easeOutCubic(progressIn(v, 0.2, 0.4)),
    trailOpacity: 1 - smoothstep(0.5, 0.64, v),
    plumeWidth:
      0.003 + 0.15 * easeOutCubic(progressIn(v, 0.28, 0.46)) + 3.45 * easeInOutCubic(progressIn(v, 0.42, 0.93)),
    plumeHeight: Math.max(0.02, (stage - apex) / stage),
    plumeVisible: smoothstep(0.27, 0.31, v),
    wordmarkOpacity: 1 - smoothstep(0.5, 0.64, v),
    // Texto sai antes do rastro para nunca ser cruzado por ele
    copyOpacity: 1 - smoothstep(0.015, 0.16, v),
    copyY: -28 * smoothstep(0, 0.16, v),
    cueOpacity: 1 - smoothstep(0, 0.035, v),
  }
}

/** Entrada de um indicador dentro do palco: sobe `lift` px enquanto aparece. */
export function revealFrame(v: number, start: number, span: number, lift: number) {
  const opacity = smoothstep(start, start + span, v)
  return { opacity, y: (1 - opacity) * lift }
}
