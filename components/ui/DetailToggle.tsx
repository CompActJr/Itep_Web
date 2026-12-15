'use client'

import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

interface DetailToggleProps {
  readonly expanded: boolean
  readonly onToggle: () => void
  /** id da lista cujo texto muda. */
  readonly controls: string
  readonly moreLabel: string
  readonly lessLabel: string
  readonly className?: string
}

/**
 * Um botão por seção troca o resumo pelo texto completo (e volta).
 * Melhor que um acordeão por item: o resumo continua sendo uma lista só, e quem quer profundidade
 * clica uma vez e lê tudo.
 */
export function DetailToggle({ expanded, onToggle, controls, moreLabel, lessLabel, className }: DetailToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
      className={cn(
        'inline-flex min-h-11 w-fit items-center gap-1.5 rounded-full text-[15px] font-semibold text-azul-800 hover:text-petrol-900',
        className,
      )}
    >
      {expanded ? lessLabel : moreLabel}
      <ChevronDown className={cn('size-4 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
    </button>
  )
}
