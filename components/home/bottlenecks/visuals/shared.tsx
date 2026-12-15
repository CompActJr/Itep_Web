'use client'

import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

export type VisualMode = 'antes' | 'depois'

export interface VisualProps {
  readonly mode: VisualMode
  /** Entregável destacado (slug do entregável) ou `null`. */
  readonly active: string | null
  /** Descrição do desenho para leitores de tela, no Antes e no Depois (content/gargalos.json, `visual`). */
  readonly descricao: { readonly antes: string; readonly depois: string }
}

/** Paleta do desenho técnico. Laranja só marca problema; ciano só marca solução. */
export const INK = {
  navy: '#0C3F51',
  navy2: '#135A72',
  muted: '#9AB3BC',
  mutedDark: '#5F7A85',
  line: '#C9D9DF',
  alert: '#C2410C',
  cyan: '#29A3C9',
  cyanDark: '#0C6F9B',
  cyanSoft: '#BFE5EF',
} as const

const EASE = [0.16, 1, 0.3, 1] as const

interface FrameProps {
  readonly mode: VisualMode
  readonly label: string
  readonly antes: ReactNode
  readonly depois: ReactNode
}

/** Moldura SVG 360x200 com troca suave entre Antes e Depois. */
export function VisualFrame({ mode, label, antes, depois }: FrameProps) {
  return (
    <svg viewBox="0 0 360 200" className="h-full w-full" role="img" aria-label={label}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.g
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38, ease: EASE }}
        >
          {mode === 'antes' ? antes : depois}
        </motion.g>
      </AnimatePresence>
    </svg>
  )
}

interface PartProps {
  readonly id: string
  readonly active: string | null
  readonly children: ReactNode
}

/** Agrupa os elementos de um entregável; os demais ficam esmaecidos quando há destaque. */
export function Part({ id, active, children }: PartProps) {
  const dimmed = active !== null && active !== id
  return (
    <motion.g animate={{ opacity: dimmed ? 0.16 : 1 }} transition={{ duration: 0.25, ease: EASE }}>
      {children}
    </motion.g>
  )
}

interface LabelProps {
  readonly x: number
  readonly y: number
  readonly children: ReactNode
  readonly anchor?: 'start' | 'middle' | 'end'
  readonly color?: string
  readonly size?: number
}

export function Label({ x, y, children, anchor = 'start', color = INK.navy, size = 9.5 }: LabelProps) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={color} className="font-label" letterSpacing="-0.02em">
      {children}
    </text>
  )
}

/** Entrada escalonada para os elementos do estado Depois. */
export function rise(index: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.05 * index, duration: 0.45, ease: EASE },
  }
}

/** Crescimento vertical a partir da base (barras). */
export function grow(index: number) {
  return {
    initial: { scaleY: 0 },
    animate: { scaleY: 1 },
    transition: { delay: 0.04 * index, duration: 0.55, ease: EASE },
    style: { originY: 1 },
  }
}

export function Arrowhead({
  x,
  y,
  angle,
  color,
}: {
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly color: string
}) {
  return <polygon points="0,-4 8,0 0,4" fill={color} transform={`translate(${x} ${y}) rotate(${angle})`} />
}
