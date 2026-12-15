import { useId } from 'react'
import { cn } from '@/lib/cn'
import { BRAND, BRAND_GRADIENT_STOPS, BRAND_SOLID } from './brandColors'
import {
  LOCKUP_ASPECT,
  LOCKUP_SYMBOL,
  LOCKUP_VIEWBOX,
  WORDMARK_BOX,
  WORDMARK_ITEP,
  WORDMARK_JR,
  WORDMARK_TAGLINE,
} from './logoPaths'
import type { MarkTone } from './ItepMark'

export { LOCKUP_ASPECT }

type PieceId = keyof typeof LOCKUP_SYMBOL

interface ItepLogoProps {
  readonly tone?: MarkTone
  readonly className?: string
  /** Texto para leitores de tela. Sem ele o logo é decorativo. */
  readonly title?: string
}

/**
 * Assinatura horizontal oficial (manual, pág. 5): símbolo + "ITEP" + "jr" + "EMPRESA DE CONSULTORIA".
 * Redução mínima do manual: 4 cm de largura na versão horizontal (≈ 152px a 96 dpi). Não usar menor que isso.
 */
export function ItepLogo({ tone = 'brand', className, title }: ItepLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gradientId = (piece: PieceId) => `lockup-${piece}-${uid}`
  const letters = tone === 'brand' ? BRAND.blue : BRAND_SOLID[tone]
  const pieces = Object.keys(LOCKUP_SYMBOL) as PieceId[]

  return (
    <svg
      viewBox={LOCKUP_VIEWBOX}
      className={cn('block', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {tone === 'brand' ? (
        <defs>
          {pieces.map((piece) => (
            <linearGradient
              key={piece}
              id={gradientId(piece)}
              x1={LOCKUP_SYMBOL[piece].x1}
              y1="0"
              x2={LOCKUP_SYMBOL[piece].x2}
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              {BRAND_GRADIENT_STOPS.map((stop) => (
                <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
              ))}
            </linearGradient>
          ))}
        </defs>
      ) : null}
      {pieces.map((piece) => (
        <polygon
          key={piece}
          points={LOCKUP_SYMBOL[piece].points}
          fill={tone === 'brand' ? `url(#${gradientId(piece)})` : BRAND_SOLID[tone]}
        />
      ))}
      <g fill={letters}>
        <path d={WORDMARK_ITEP} />
        <path d={WORDMARK_JR} />
        <path d={WORDMARK_TAGLINE} />
      </g>
    </svg>
  )
}

interface ItepWordmarkProps {
  readonly className?: string
  readonly color?: string
  /** Inclui "EMPRESA DE CONSULTORIA" sob o nome. */
  readonly tagline?: boolean
}

/** Só as letras do logotipo ("ITEP jr" e, opcionalmente, o descritor), para composições com o símbolo animado à parte. */
export function ItepWordmark({ className, color = '#ffffff', tagline = false }: ItepWordmarkProps) {
  const height = tagline ? WORDMARK_BOX.height : WORDMARK_BOX.heightNoTagline
  return (
    <svg
      viewBox={`${WORDMARK_BOX.x} ${WORDMARK_BOX.y} ${WORDMARK_BOX.width} ${height}`}
      className={cn('block', className)}
      aria-hidden="true"
      focusable="false"
    >
      <g fill={color}>
        <path d={WORDMARK_ITEP} />
        <path d={WORDMARK_JR} />
        {tagline ? <path d={WORDMARK_TAGLINE} /> : null}
      </g>
    </svg>
  )
}

export const WORDMARK_ASPECT = WORDMARK_BOX.width / WORDMARK_BOX.heightNoTagline
export const WORDMARK_TAGLINE_ASPECT = WORDMARK_BOX.width / WORDMARK_BOX.height
