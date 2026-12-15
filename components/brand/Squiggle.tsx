import { cn } from '@/lib/cn'

/**
 * Rabiscos: o traço grosso, de pontas redondas e em baixo contraste que atravessa os posts e stories do
 * @itepjr ("O problema da sua empresa pode estar nos processos que você não enxerga", "Quem somos",
 * "Serviços"). A linguagem visual atual da ITEP é redonda, não pontuda.
 * Puramente decorativo e estático (sem animação, sem custo de composição).
 */

type Tone = 'light' | 'dark'
type Variant = 'loop' | 'wave' | 'curl'

interface SquiggleProps {
  readonly tone?: Tone
  readonly variant?: Variant
  readonly className?: string
  /** Espessura do traço nas unidades do desenho (400 de largura). */
  readonly weight?: number
}

/** Traços em 400 x 300, desenhados para sair pelas bordas como nos posts. */
const PATHS: Record<Variant, string> = {
  // Entra pela esquerda, dá uma volta fechada e sai pela direita
  loop: 'M-30 70 C40 20 140 30 150 105 C158 168 88 196 74 146 C60 96 150 58 232 92 C306 122 330 214 430 180',
  // Onda larga, como a da base dos stories
  wave: 'M-30 210 C40 130 110 270 196 190 C270 122 330 120 430 196',
  // Canto: desce do alto, enrola e escapa para baixo
  curl: 'M430 -20 C364 52 300 18 282 82 C266 140 330 162 350 118 C370 74 302 34 248 70 C188 110 214 206 130 238 C80 258 30 236 -30 270',
}

const COLORS: Record<Tone, { readonly stroke: string; readonly opacity: number }> = {
  // Sobre claro: o azul claro oficial, bem transparente
  light: { stroke: '#29A3C9', opacity: 0.2 },
  // Sobre o azul/petróleo: azul-gelo quase transparente, como nos posts
  dark: { stroke: '#8FCDE1', opacity: 0.16 },
}

export function Squiggle({ tone = 'light', variant = 'loop', className, weight = 22 }: SquiggleProps) {
  const color = COLORS[tone]
  return (
    <svg
      viewBox="0 0 400 300"
      aria-hidden="true"
      focusable="false"
      className={cn('block overflow-visible', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      <path
        d={PATHS[variant]}
        fill="none"
        stroke={color.stroke}
        strokeOpacity={color.opacity}
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
