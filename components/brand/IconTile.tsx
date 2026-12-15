import {
  Banknote,
  ChessKing,
  FileChartColumnIncreasing,
  Fuel,
  type LucideIcon,
  Plane,
  Rocket,
  ScanSearch,
  Sparkles,
  Workflow,
} from 'lucide-react'
import type { IconeSolucao, IconeValor } from '@/lib/content/schemas'
import { cn } from '@/lib/cn'
import { ItepMark } from './ItepMark'

/** Ícones das soluções, no espírito dos círculos do portfólio (xadrez, relatório, dinheiro, lupa de dados, fluxograma). */
export const SOLUTION_ICONS: Record<IconeSolucao, LucideIcon> = {
  chess: ChessKing,
  report: FileChartColumnIncreasing,
  money: Banknote,
  data: ScanSearch,
  flow: Workflow,
}

const VALUE_ICONS: Record<Exclude<IconeValor, 'crew'>, LucideIcon> = {
  rocket: Rocket,
  fuel: Fuel,
  plane: Plane,
  pride: Sparkles,
}

interface SolutionIconProps {
  readonly icon: IconeSolucao
  readonly className?: string
  /** `round`: círculo azul cheio (portfólio). `soft`: círculo claro com ícone azul (estado inativo). */
  readonly look?: 'round' | 'soft'
}

/** Círculo da solução: azul chapado do manual com o ícone em linha branca. */
export function SolutionIcon({ icon, className, look = 'round' }: SolutionIconProps) {
  const Icon = SOLUTION_ICONS[icon]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full',
        look === 'round'
          ? 'bg-[linear-gradient(135deg,#177EAE,#0C6F9B)] text-white shadow-[inset_0_0_0_2px_rgb(255_255_255/0.12)]'
          : 'bg-white text-azul-700 ring-1 ring-sky-200',
        className,
      )}
    >
      <Icon className="size-[48%]" strokeWidth={1.6} />
    </span>
  )
}

/** Ladrilho dos valores (story "Nossos valores"): quadrado arredondado azul com ícone branco. */
export function ValueIconTile({ icon, className }: { readonly icon: IconeValor; readonly className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center rounded-xl bg-azul-600 text-white', className)}
    >
      {icon === 'crew' ? (
        <ItepMark tone="white" className="h-[46%] w-auto" />
      ) : (
        (() => {
          const Icon = VALUE_ICONS[icon]
          return <Icon className="size-[52%]" strokeWidth={1.7} />
        })()
      )}
    </span>
  )
}
