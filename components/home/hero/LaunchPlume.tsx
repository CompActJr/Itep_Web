'use client'

import { motion, type MotionValue } from 'framer-motion'
import type { Ref } from 'react'

interface LaunchPlumeProps {
  /** Abertura do rasgo (scaleX a partir do eixo central). */
  readonly width?: MotionValue<number>
  /** Altura do rasgo (scaleY a partir do chão): define onde fica o vértice, colado no foguete. */
  readonly height?: MotionValue<number>
  readonly visible?: MotionValue<number>
  /** Alternativa aos motion values: o rasgo é animado de fora (Scroll-driven Animations). */
  readonly nodeRef?: Ref<HTMLDivElement>
}

/**
 * Rasgo do rastro de voo: uma cortina que se abre a partir da linha do foguete.
 * A borda é uma parábola (vertical junto ao foguete, abrindo em curva até o chão),
 * então cada instante da animação desenha uma curva da família vermelho → verde do esboço.
 *
 * Em coordenadas 0..1000, o contorno direito é x = 500 + 500·(y/1000)², que uma Bézier
 * quadrática com controle em (500, 500) descreve exatamente. Escalar só em X e Y mantém
 * a forma na mesma família, então toda a animação é transform (GPU).
 */
export function LaunchPlume({ width, height, visible, nodeRef }: LaunchPlumeProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      <motion.div
        ref={nodeRef}
        data-hero="plume"
        // -bottom-1: a base passa 4px do palco para nenhuma linha de céu aparecer no arredondamento da escala
        className="absolute inset-x-0 top-0 -bottom-1 origin-bottom will-change-transform"
        style={width && height && visible ? { scaleX: width, scaleY: height, opacity: visible } : { opacity: 0 }}
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          {/* Sombra discreta do lado do céu: dá espessura de tecido à borda do rasgo */}
          <path d={bell(1.16)} fill="#0C3F51" opacity="0.1" />
          {/* Fio de luz ciano na borda */}
          <path d={bell(1.04)} fill="#DDF0F6" />
          {/* Abertura */}
          <path d={bell(1)} fill="#ffffff" />
        </svg>
      </motion.div>
    </div>
  )
}

/** Contorno em forma de sino com vértice em (500, 0) e meia-largura `factor`·500 no chão. */
function bell(factor: number): string {
  const right = 500 + 500 * factor
  const left = 500 - 500 * factor
  return `M500,0 Q500,500 ${right},1000 L${left},1000 Q500,500 500,0 Z`
}
