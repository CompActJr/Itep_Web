'use client'

import { motion, type MotionValue } from 'framer-motion'
import { type Ref, useId } from 'react'
import { cn } from '@/lib/cn'
import { BRAND_GRADIENT_STOPS, BRAND_SOLID } from './brandColors'

/**
 * Símbolo oficial da ITEP Jr. em vetor (só o símbolo, sem as letras).
 * Geometria do Manual de Identidade Visual (pág. 5) normalizada para 1024 de largura: chevron, núcleo e duas aletas.
 * Cada peça tem o próprio degradê horizontal claro → escuro, como no arquivo oficial (a aleta direita espelhada).
 * As peças ficam separadas para que o Hero possa animá-las individualmente.
 */
export const MARK_ASPECT = 1024 / 947.2

const PIECES = {
  chevron: { points: '512,0 932.6,728.4 718.3,728.4 512,371.2 305.8,728.4 91.5,728.4', x1: 91.5, x2: 932.6 },
  finLeft: { points: '0,726.9 252.6,726.9 126.3,945.7', x1: 0, x2: 252.6 },
  finRight: { points: '771.4,728.4 1024,728.4 897.7,947.2', x1: 1024, x2: 771.4 },
  core: { points: '301.7,945.7 722.3,945.7 512,581.5', x1: 301.7, x2: 722.3 },
} as const

type PieceId = keyof typeof PIECES

/** Versões do manual (pág. 6): degradê, branca (sobre azul/foto), azul chapada e preta. */
export type MarkTone = 'brand' | 'white' | 'blue' | 'black'

interface ItepMarkProps {
  readonly tone?: MarkTone
  readonly className?: string
  /** Quando informado, o símbolo é anunciado para leitores de tela. */
  readonly title?: string
  /** 0 a 1: brilho do núcleo (ignição). */
  readonly ignition?: MotionValue<number>
  /** Alternativa ao `ignition`: o núcleo é animado de fora (Scroll-driven Animations). */
  readonly coreRef?: Ref<SVGPolygonElement>
}

export function ItepMark({ tone = 'brand', className, title, ignition, coreRef }: ItepMarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gradientId = (piece: PieceId) => `itep-${piece}-${uid}`
  const glowId = `itep-glow-${uid}`
  const fillOf = (piece: PieceId) => (tone === 'brand' ? `url(#${gradientId(piece)})` : BRAND_SOLID[tone])

  return (
    <svg
      viewBox="0 0 1024 947.2"
      className={cn('block', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        {tone === 'brand'
          ? (Object.keys(PIECES) as PieceId[]).map((piece) => (
              <linearGradient
                key={piece}
                id={gradientId(piece)}
                x1={PIECES[piece].x1}
                y1="0"
                x2={PIECES[piece].x2}
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                {BRAND_GRADIENT_STOPS.map((stop) => (
                  <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
                ))}
              </linearGradient>
            ))
          : null}
        <linearGradient id={glowId} x1="512" y1="581.5" x2="512" y2="945.7" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#bfe5ef" />
          <stop offset="1" stopColor="#29a3c9" />
        </linearGradient>
      </defs>
      {(Object.keys(PIECES) as PieceId[]).map((piece) => (
        <polygon key={piece} points={PIECES[piece].points} fill={fillOf(piece)} />
      ))}
      {ignition || coreRef ? (
        <motion.polygon
          ref={coreRef}
          points={PIECES.core.points}
          fill={`url(#${glowId})`}
          style={ignition ? { opacity: ignition } : { opacity: 0 }}
        />
      ) : null}
    </svg>
  )
}
